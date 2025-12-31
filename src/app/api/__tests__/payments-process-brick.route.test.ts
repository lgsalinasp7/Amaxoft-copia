/**
 * Tests unitarios para /api/payments/process-brick
 * Valida procesamiento de pagos desde Payment Brick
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

import { POST } from "../payments/process-brick/route";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { validateBody } from "@/lib/middleware-modules/validation";
import { mercadoPagoService } from "@/services/mercadoPagoService";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { PaymentStatus } from "@prisma/client";

jest.mock("@/lib/middleware-modules/auth", () => ({
  withAuth: jest.fn(),
}));

jest.mock("@/lib/middleware-modules/validation", () => ({
  validateBody: jest.fn(),
}));

jest.mock("@/services/mercadoPagoService", () => ({
  mercadoPagoService: {
    getPayment: jest.fn(),
  },
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    payment: {
      upsert: jest.fn(),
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
    warn: jest.fn(),
  },
}));

describe("/api/payments/process-brick", () => {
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
        paymentId: "mp-payment-123",
        formData: {},
      },
    });
  });

  it("debe procesar pago desde Brick exitosamente", async () => {
    const mockQuotation = {
      id: "quotation-1",
      userId: "user-1",
      membership: null,
      user: {
        id: "user-1",
        email: "user@test.com",
        name: "Test User",
      },
    };

    const mockMpPayment = {
      id: "mp-payment-123",
      status: "approved",
      status_detail: "accredited",
      transaction_amount: 100000,
    };

    const mockPayment = {
      id: "payment-1",
      status: PaymentStatus.COMPLETED,
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (mercadoPagoService.getPayment as jest.Mock).mockResolvedValue(mockMpPayment);
    (prisma.quotation.update as jest.Mock).mockResolvedValue({
      ...mockQuotation,
      status: "PAYMENT_VALIDATING",
      paidAt: new Date(),
    });
    (prisma.payment.upsert as jest.Mock).mockResolvedValue(mockPayment);

    const request = new NextRequest("http://localhost/api/payments/process-brick", {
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
    expect(mercadoPagoService.getPayment).toHaveBeenCalledWith("mp-payment-123");
    expect(prisma.quotation.update).toHaveBeenCalled();
  });

  it("debe rechazar si no está autenticado", async () => {
    const { NextResponse } = require("next/server");
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 }),
    });

    const request = new NextRequest("http://localhost/api/payments/process-brick", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        paymentId: "mp-payment-123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(response.status).toBe(401);
  });

  it("debe rechazar cotización no encontrada", async () => {
    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/payments/process-brick", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "nonexistent",
        paymentId: "mp-payment-123",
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
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/payments/process-brick", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        paymentId: "mp-payment-123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body.success).toBe(false);
    expect(body.error).toContain("permiso");
  });

  it("debe rechazar datos inválidos", async () => {
    const { NextResponse } = require("next/server");
    (validateBody as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "Datos inválidos" }, { status: 400 }),
    });

    const request = new NextRequest("http://localhost/api/payments/process-brick", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "",
        paymentId: "",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
  });

  it("debe manejar errores de Mercado Pago", async () => {
    const mockQuotation = {
      id: "quotation-1",
      userId: "user-1",
      membership: null,
      user: {
        id: "user-1",
        email: "user@test.com",
        name: "Test User",
      },
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (mercadoPagoService.getPayment as jest.Mock).mockRejectedValue(new Error("Mercado Pago error"));

    const request = new NextRequest("http://localhost/api/payments/process-brick", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        paymentId: "mp-payment-123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    // El código maneja el error de Mercado Pago directamente y retorna 500
    expect(response.status).toBe(500);
    expect(body.success).toBe(false);
    expect(body.error).toContain("Mercado Pago");
  });
});
