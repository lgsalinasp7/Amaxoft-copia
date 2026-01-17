/**
 * Tests unitarios para /api/payments/complete
 * Valida registro de pagos completados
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

import { POST } from "../payments/complete/route";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { prisma } from "@/lib/prisma";
import { trackPaymentCompleted } from "@/lib/conversion-tracking";
import { handleApiError } from "@/lib/error-handler";
import { QuotationStatus } from "@prisma/client";

jest.mock("@/lib/middleware-modules/auth", () => ({
  withAuth: jest.fn(),
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    advisorQuotation: {
      findFirst: jest.fn(),
    },
    user: {
      findMany: jest.fn(),
    },
  },
}));

jest.mock("@/lib/conversion-tracking", () => ({
  trackPaymentCompleted: jest.fn(),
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
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock("@/services/notificationService", () => ({
  notificationService: {
    createNotification: jest.fn(),
  },
}));

describe("/api/payments/complete", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "user-1",
          email: "user@test.com",
          customId: "USST-000001",
        },
      },
    });
    (prisma.advisorQuotation.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.user.findMany as jest.Mock).mockResolvedValue([]);
  });

  it("debe registrar pago completado exitosamente", async () => {
    const mockQuotation = {
      id: "quotation-1",
      userId: "user-1",
      status: QuotationStatus.AUTHORIZED,
      consecutiveNumber: "COT-000001",
      grandTotal: { toNumber: () => 100000 },
      membership: null,
      quotationItems: [],
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (prisma.quotation.update as jest.Mock).mockResolvedValue({
      ...mockQuotation,
      status: "PAYMENT_VALIDATING",
      paidAt: new Date(),
    });

    const request = new NextRequest("http://localhost/api/payments/complete", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        paymentId: "mp-payment-123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toContain("recibido exitosamente");
    expect(body.data.status).toBe("PAYMENT_VALIDATING");
    expect(prisma.quotation.update).toHaveBeenCalled();
    expect(trackPaymentCompleted).toHaveBeenCalled();
  });

  it("debe rechazar si no está autenticado", async () => {
    const { NextResponse } = require("next/server");
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 }),
    });

    const request = new NextRequest("http://localhost/api/payments/complete", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(response.status).toBe(401);
  });

  it("debe rechazar si falta quotationId", async () => {
    const request = new NextRequest("http://localhost/api/payments/complete", {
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

    const request = new NextRequest("http://localhost/api/payments/complete", {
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

  it("debe rechazar si la cotización no pertenece al usuario", async () => {
    const mockQuotation = {
      id: "quotation-1",
      userId: "other-user",
      status: QuotationStatus.AUTHORIZED,
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/payments/complete", {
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
    expect(body.error).toContain("permisos");
  });

  it("debe rechazar si la cotización no está en estado válido", async () => {
    const mockQuotation = {
      id: "quotation-1",
      userId: "user-1",
      status: QuotationStatus.OPEN,
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/payments/complete", {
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
    expect(body.error).toContain("no esta en estado para pago");
  });

  it("debe retornar éxito si la cotización ya está pagada", async () => {
    const mockQuotation = {
      id: "quotation-1",
      userId: "user-1",
      status: QuotationStatus.PAID,
      paidAt: new Date(),
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/payments/complete", {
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
    expect(body.message).toContain("ya fue pagada");
    expect(prisma.quotation.update).not.toHaveBeenCalled();
  });

  it("debe manejar errores de base de datos", async () => {
    (prisma.quotation.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/payments/complete", {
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
