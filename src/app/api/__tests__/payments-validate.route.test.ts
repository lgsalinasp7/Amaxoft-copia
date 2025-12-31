/**
 * Tests unitarios para /api/payments/validate
 * Valida validación de pagos por asesores/admins
 */

jest.mock("next/server", () => ({
  NextRequest: jest.fn((url, init) => ({
    url: typeof url === "string" ? url : url.toString(),
    method: init?.method || "GET",
    headers: {
      get: jest.fn((name) => {
        if (name === "x-request-id") return init?.headers?.["x-request-id"] || null;
        return null;
      }),
    },
    json: async () => (init?.body ? JSON.parse(init.body) : {}),
  })),
  NextResponse: {
    json: jest.fn((data, init) => {
      const response = {
        status: init?.status || 200,
        json: async () => data,
        headers: new Headers(),
      };
      (response.headers as any).set = jest.fn();
      return response;
    }),
  },
}));

import { POST } from "../payments/validate/route";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { prisma } from "@/lib/prisma";
import {
  trackPaymentValidated,
  trackMembershipActivated,
  trackTenantCreated,
  trackDashboardAccessGranted,
} from "@/lib/conversion-tracking";
import { handleApiError } from "@/lib/error-handler";
import { QuotationStatus } from "@prisma/client";

jest.mock("@/lib/middleware-modules/auth", () => ({
  withAuth: jest.fn(),
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

jest.mock("@/lib/conversion-tracking", () => ({
  trackPaymentValidated: jest.fn(),
  trackMembershipActivated: jest.fn(),
  trackTenantCreated: jest.fn(),
  trackDashboardAccessGranted: jest.fn(),
}));

jest.mock("@/lib/error-handler", () => ({
  handleApiError: jest.fn((error: any) => {
    const { NextResponse } = require("next/server");
    const status = error?.statusCode || error?.status || 500;
    const message = error?.message || error?.error || "Error interno";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status }
    );
  }),
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    debug: jest.fn(),
    error: jest.fn(),
  },
}));

describe("/api/payments/validate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "advisor-1",
          email: "advisor@test.com",
          role: "ASIN",
          customId: "ASIN-000001",
        },
      },
    });
  });

  it("debe validar pago exitosamente", async () => {
    const mockQuotation = {
      id: "quotation-1",
      userId: "user-1",
      status: "PAYMENT_VALIDATING",
      consecutiveNumber: "COT-000001",
      grandTotal: { toNumber: () => 100000 },
      clientEmail: "client@test.com",
      clientName: "Test Client",
      membershipId: null,
      membership: null,
      quotationItems: [],
      user: {
        id: "user-1",
        email: "client@test.com",
      },
    };

    const mockTransaction = jest.fn(async (callback: any) => {
      const tx = {
        quotation: {
          update: jest.fn(),
        },
        user: {
          update: jest.fn(),
        },
        membershipHistory: {
          create: jest.fn(),
        },
        tenant: {
          findUnique: jest.fn(),
          create: jest.fn(),
        },
        quotationStatusHistory: {
          create: jest.fn(),
        },
      };
      return await callback(tx);
    });

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (prisma.$transaction as jest.Mock).mockImplementation(mockTransaction);

    const request = new NextRequest("http://localhost/api/payments/validate", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toContain("validado exitosamente");
    expect(body.data.status).toBe("PAID");
    expect(prisma.$transaction).toHaveBeenCalled();
    expect(trackPaymentValidated).toHaveBeenCalled();
    expect(trackDashboardAccessGranted).toHaveBeenCalled();
  });

  it("debe rechazar si no está autenticado", async () => {
    const { NextResponse } = require("next/server");
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 }),
    });

    const request = new NextRequest("http://localhost/api/payments/validate", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(response.status).toBe(401);
  });

  it("debe rechazar si no tiene permisos", async () => {
    const { NextResponse } = require("next/server");
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json(
        { success: false, error: "No tienes permisos para validar pagos" },
        { status: 403 }
      ),
    });

    const request = new NextRequest("http://localhost/api/payments/validate", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body.success).toBe(false);
  });

  it("debe rechazar si falta quotationId", async () => {
    const request = new NextRequest("http://localhost/api/payments/validate", {
      method: "POST",
      body: JSON.stringify({}),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toContain("cotizacion requerido");
  });

  it("debe rechazar cotización no encontrada", async () => {
    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/payments/validate", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "nonexistent",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toContain("no encontrada");
  });

  it("debe rechazar si la cotización no está en PAYMENT_VALIDATING", async () => {
    const mockQuotation = {
      id: "quotation-1",
      userId: "user-1",
      status: QuotationStatus.AUTHORIZED,
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/payments/validate", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toContain("no esta pendiente de validacion");
  });

  it("debe rechazar si la cotización no tiene usuario asociado", async () => {
    const mockQuotation = {
      id: "quotation-1",
      userId: null,
      status: "PAYMENT_VALIDATING",
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/payments/validate", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toContain("no tiene un usuario asociado");
  });

  it("debe manejar errores de base de datos", async () => {
    (prisma.quotation.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/payments/validate", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
