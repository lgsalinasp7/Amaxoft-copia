/**
 * Tests unitarios para /api/payments/create-preference
 * Valida creación de preferencias de pago en Mercado Pago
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

import { POST } from "../payments/create-preference/route";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { validateBody } from "@/lib/middleware-modules/validation";
import { mercadoPagoService } from "@/services/mercadoPagoService";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";

jest.mock("@/lib/middleware-modules/auth", () => ({
  withAuth: jest.fn(),
}));

jest.mock("@/lib/middleware-modules/validation", () => ({
  validateBody: jest.fn(),
}));

jest.mock("@/services/mercadoPagoService", () => ({
  mercadoPagoService: {
    createPaymentPreference: jest.fn(),
  },
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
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
    error: jest.fn(),
  },
}));

describe("/api/payments/create-preference", () => {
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
    (validateBody as jest.Mock).mockResolvedValue({
      success: true,
      data: {
        quotationId: "quotation-1",
        amount: 100000,
        description: "Test quotation",
      },
    });
  });

  it("debe crear preferencia de pago exitosamente", async () => {
    const mockUser = {
      id: "user-1",
      email: "user@test.com",
      name: "Test User",
      companyName: null,
    };

    const mockPreference = {
      id: "preference-123",
      init_point: "https://www.mercadopago.com/checkout/v1/redirect?pref_id=preference-123",
      sandbox_init_point: "https://www.mercadopago.com/checkout/v1/redirect?pref_id=preference-123",
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (mercadoPagoService.createPaymentPreference as jest.Mock).mockResolvedValue(mockPreference);

    const request = new NextRequest("http://localhost/api/payments/create-preference", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        amount: 100000,
        description: "Test quotation",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect([200, 201]).toContain(response.status);
    expect(body.success).toBe(true);
    expect(body.data.preferenceId).toBe("preference-123");
    expect(body.data.initPoint).toBeDefined();
    expect(mercadoPagoService.createPaymentPreference).toHaveBeenCalled();
  });

  it("debe rechazar si no está autenticado", async () => {
    const { NextResponse } = require("next/server");
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 }),
    });

    const request = new NextRequest("http://localhost/api/payments/create-preference", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        amount: 100000,
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(response.status).toBe(401);
  });

  it("debe rechazar usuario no encontrado", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/payments/create-preference", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        amount: 100000,
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toContain("no encontrado");
  });

  it("debe rechazar datos inválidos", async () => {
    const mockUser = {
      id: "user-1",
      email: "user@test.com",
      name: "Test User",
      companyName: null,
    };

    const { NextResponse } = require("next/server");
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (validateBody as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "Datos inválidos" }, { status: 400 }),
    });

    const request = new NextRequest("http://localhost/api/payments/create-preference", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "",
        amount: -100,
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
  });

  it("debe manejar errores de Mercado Pago", async () => {
    const mockUser = {
      id: "user-1",
      email: "user@test.com",
      name: "Test User",
      companyName: null,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (mercadoPagoService.createPaymentPreference as jest.Mock).mockRejectedValue(
      new Error("Mercado Pago error")
    );

    const request = new NextRequest("http://localhost/api/payments/create-preference", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        amount: 100000,
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
