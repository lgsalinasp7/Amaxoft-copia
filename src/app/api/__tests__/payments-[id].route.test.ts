/**
 * Tests unitarios para /api/payments/[id]
 * Valida obtención y actualización de pagos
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

import { GET, PUT } from "../payments/[id]/route";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit } from "@/lib/middleware-modules/rate-limit";
import { paymentService } from "@/services/paymentService";
import { handleApiError } from "@/lib/error-handler";
import { PaymentStatus, PaymentMethod } from "@prisma/client";

jest.mock("@/lib/middleware-modules/auth", () => ({
  withAuth: jest.fn(),
}));

jest.mock("@/lib/middleware-modules/rate-limit", () => ({
  withRateLimit: jest.fn(),
  RateLimitMiddleware: {
    CONFIGS: {
      GENERAL: {},
    },
  },
}));

jest.mock("@/services/paymentService", () => ({
  paymentService: {
    getPaymentById: jest.fn(),
    updatePayment: jest.fn(),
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

jest.mock("@/lib/middleware-modules/audit", () => ({
  logDataChange: jest.fn(),
}));

describe("/api/payments/[id]", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "user-1",
          role: "USST",
          customId: "USST-000001",
        },
      },
    });
  });

  describe("GET", () => {
    it("debe obtener pago por ID exitosamente", async () => {
      const mockPayment = {
        id: "payment-123",
        amount: 100000,
        status: PaymentStatus.PENDING,
        paymentMethod: PaymentMethod.CREDIT_CARD,
      };

      (paymentService.getPaymentById as jest.Mock).mockResolvedValue(mockPayment);

      const request = new NextRequest("http://localhost/api/payments/payment-123", {
        method: "GET",
        headers: {},
      }) as any;

      const response = await GET(request, {
        params: Promise.resolve({ id: "payment-123" }),
      });
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.success).toBe(true);
      expect(body.data).toEqual(mockPayment);
      expect(paymentService.getPaymentById).toHaveBeenCalledWith("payment-123");
    });

    it("debe rechazar si no está autenticado", async () => {
      const { NextResponse } = require("next/server");
      (withAuth as jest.Mock).mockResolvedValue({
        success: false,
        response: NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 }),
      });

      const request = new NextRequest("http://localhost/api/payments/payment-123", {
        method: "GET",
        headers: {},
      }) as any;

      const response = await GET(request, {
        params: Promise.resolve({ id: "payment-123" }),
      });

      expect(response.status).toBe(401);
    });

    it("debe rechazar pago no encontrado", async () => {
      (paymentService.getPaymentById as jest.Mock).mockResolvedValue(null);

      const request = new NextRequest("http://localhost/api/payments/nonexistent", {
        method: "GET",
        headers: {},
      }) as any;

      const response = await GET(request, {
        params: Promise.resolve({ id: "nonexistent" }),
      });
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body.success).toBe(false);
      expect(body.error).toContain("no encontrado");
    });

    it("debe rechazar parámetros inválidos", async () => {
      const request = new NextRequest("http://localhost/api/payments/", {
        method: "GET",
        headers: {},
      }) as any;

      const response = await GET(request, {
        params: Promise.resolve({ id: "" }),
      });
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.success).toBe(false);
    });

    it("debe manejar errores de base de datos", async () => {
      (paymentService.getPaymentById as jest.Mock).mockRejectedValue(new Error("Database error"));

      const request = new NextRequest("http://localhost/api/payments/payment-123", {
        method: "GET",
        headers: {},
      }) as any;

      const response = await GET(request, {
        params: Promise.resolve({ id: "payment-123" }),
      });

      expect(handleApiError).toHaveBeenCalled();
      expect(response.status).toBe(500);
    });
  });

  describe("PUT", () => {
    beforeEach(() => {
      // Configurar withAuth para PUT (requiere roles de admin)
      (withAuth as jest.Mock).mockResolvedValue({
        success: true,
        context: {
          user: {
            id: "admin-1",
            role: "ADM1",
            customId: "ADM1-000001",
          },
        },
      });
    });

    it("debe actualizar pago exitosamente", async () => {
      const mockCurrentPayment = {
        id: "payment-123",
        amount: 100000,
        status: PaymentStatus.PENDING,
      };

      const mockUpdatedPayment = {
        id: "payment-123",
        amount: 150000,
        status: PaymentStatus.COMPLETED,
        paymentMethod: PaymentMethod.BANK_TRANSFER,
      };

      (paymentService.getPaymentById as jest.Mock).mockResolvedValue(mockCurrentPayment);
      (paymentService.updatePayment as jest.Mock).mockResolvedValue(mockUpdatedPayment);

      const request = new NextRequest("http://localhost/api/payments/payment-123", {
        method: "PUT",
        body: JSON.stringify({
          status: PaymentStatus.COMPLETED,
          amount: 150000,
        }),
        headers: {},
      }) as any;

      const response = await PUT(request, {
        params: Promise.resolve({ id: "payment-123" }),
      });
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.success).toBe(true);
      expect(body.data).toEqual(mockUpdatedPayment);
      expect(paymentService.getPaymentById).toHaveBeenCalledWith("payment-123");
      expect(paymentService.updatePayment).toHaveBeenCalled();
    });

    it("debe rechazar datos inválidos", async () => {
      const request = new NextRequest("http://localhost/api/payments/payment-123", {
        method: "PUT",
        body: JSON.stringify({
          amount: -100,
        }),
        headers: {},
      }) as any;

      const response = await PUT(request, {
        params: Promise.resolve({ id: "payment-123" }),
      });
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.success).toBe(false);
    });

    it("debe rechazar parámetros inválidos", async () => {
      const request = new NextRequest("http://localhost/api/payments/", {
        method: "PUT",
        body: JSON.stringify({
          status: PaymentStatus.COMPLETED,
        }),
        headers: {},
      }) as any;

      const response = await PUT(request, {
        params: Promise.resolve({ id: "" }),
      });
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.success).toBe(false);
    });

    it("debe manejar errores de base de datos", async () => {
      (paymentService.updatePayment as jest.Mock).mockRejectedValue(new Error("Database error"));

      const request = new NextRequest("http://localhost/api/payments/payment-123", {
        method: "PUT",
        body: JSON.stringify({
          status: PaymentStatus.COMPLETED,
        }),
        headers: {},
      }) as any;

      const response = await PUT(request, {
        params: Promise.resolve({ id: "payment-123" }),
      });

      expect(handleApiError).toHaveBeenCalled();
      expect(response.status).toBe(500);
    });
  });
});
