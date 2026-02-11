/**
 * Tests unitarios para /api/payments
 * Valida endpoints de pagos
 */

// Mock NextRequest ANTES de importar
jest.mock("next/server", () => {
  // NextResponse debe ser un constructor para que instanceof funcione en createApiHandler
  function MockNextResponse() {}
  MockNextResponse.json = jest.fn((data, init) => {
    const response = Object.create(MockNextResponse.prototype);
    response.status = init?.status || 200;
    response.json = async () => data;
    response.headers = new Headers();
    return response;
  });

  return {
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
      nextUrl: {
        searchParams: {
          get: jest.fn((key) => {
            const urlObj = new URL(typeof url === "string" ? url : url.toString());
            return urlObj.searchParams.get(key);
          }),
        },
      },
    })),
    NextResponse: MockNextResponse,
  };
});

import { GET, POST } from "../payments/route";
import { NextRequest } from "next/server";
import { paymentService } from "@/services/paymentService";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit } from "@/lib/middleware-modules/rate-limit";
import { PaymentStatus, PaymentProvider, PaymentMethod } from "@prisma/client";
import { handleApiError } from "@/lib/error-handler";

jest.mock("@/lib/middleware-modules/auth", () => ({
  withAuth: jest.fn(async (request, options) => {
    return {
      success: true,
      context: {
        user: {
          id: "user-1",
          role: "USST",
        },
      },
    };
  }),
}));

jest.mock("@/lib/middleware-modules/rate-limit", () => ({
  withRateLimit: jest.fn(),
  RateLimitMiddleware: {
    CONFIGS: {
      GENERAL: {},
      PAYMENT: {},
    },
  },
}));

jest.mock("@/services/paymentService", () => ({
  paymentService: {
    getPayments: jest.fn(),
    createPayment: jest.fn(),
  },
}));

jest.mock("@/lib/error-handler", () => ({
  handleApiError: jest.fn((error: any) => {
    const { NextResponse } = require("next/server");
    if (error?.name === "ZodError" || error?.issues) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos inválidos",
        },
        { status: 400 }
      );
    }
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

jest.mock("@/lib/middleware-modules/validation", () => {
  const { NextResponse } = require("next/server");
  const { PaymentStatus, PaymentProvider } = require("@prisma/client");
  return {
    validateQuery: jest.fn(async (request, schema) => {
      try {
        const url = new URL(request.url);
        const queryParams: Record<string, any> = {};
        url.searchParams.forEach((value, key) => {
          if (key === "status" && value) {
            queryParams[key] = value as PaymentStatus;
          } else if (key === "provider" && value) {
            queryParams[key] = value as PaymentProvider;
          } else if (key === "page" || key === "limit") {
            queryParams[key] = value;
          } else if (key === "dateFrom" || key === "dateTo") {
            queryParams[key] = value;
          } else {
            queryParams[key] = value;
          }
        });
        // El schema tiene defaults para page y limit usando transform
        const parsed = schema.parse(queryParams);
        return {
          success: true,
          data: parsed,
        };
      } catch (error: any) {
        return {
          success: false,
          response: NextResponse.json(
            {
              success: false,
              error: "Datos inválidos",
              details: error.issues || error.message,
            },
            { status: 400 }
          ),
        };
      }
    }),
    validateBody: jest.fn(async (request, schema) => {
      try {
        const body = await request.json();
        const parsed = schema.parse(body);
        return {
          success: true,
          data: parsed,
        };
      } catch (error: any) {
        return {
          success: false,
          response: NextResponse.json(
            {
              success: false,
              error: "Datos inválidos",
              details: error.issues || error.message,
            },
            { status: 400 }
          ),
        };
      }
    }),
  };
});

jest.mock("@/lib/middleware-modules/audit", () => ({
  logDataChange: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("@/lib/middleware-modules/csrf", () => ({
  withCsrf: jest.fn().mockResolvedValue({ success: true }),
}));

jest.mock("@/infrastructure/logging", () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
    child: jest.fn(() => ({
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
    })),
  },
}));

jest.mock("@/lib/api-logger", () => ({
  logApiStart: jest.fn(() => ({ requestId: "test-id" })),
  logApiSuccess: jest.fn(),
  logApiError: jest.fn(),
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
    child: jest.fn(() => ({
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
    })),
  },
}));

describe("/api/payments", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
    // Asegurar que withAuth retorne success: true por defecto
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "user-1",
          role: "USST",
        },
      },
    });
  });

  describe("GET", () => {
    it("debe listar pagos con filtros", async () => {
      const mockPayments = {
        payments: [
          {
            id: "payment-1",
            orderId: "order-1",
            amount: 100000,
            status: PaymentStatus.COMPLETED,
            provider: PaymentProvider.MERCADOPAGO,
          },
        ],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      (paymentService.getPayments as jest.Mock).mockResolvedValue(mockPayments);

      const request = new NextRequest(
        "http://localhost/api/payments?status=COMPLETED&page=1&limit=10",
        {
          method: "GET",
          headers: {},
        }
      ) as any;

      const response = await GET(request);
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.success).toBe(true);
      expect(body.data.payments).toHaveLength(1);
      expect(body.data.total).toBe(1);
    });

    it("debe filtrar por orderId", async () => {
      (paymentService.getPayments as jest.Mock).mockResolvedValue({
        payments: [],
        total: 0,
      });

      const request = new NextRequest("http://localhost/api/payments?orderId=order-1", {
        method: "GET",
        headers: {},
      }) as any;

      await GET(request);

      expect(paymentService.getPayments).toHaveBeenCalledWith(
        expect.objectContaining({
          orderId: "order-1",
        })
      );
    });

    it("debe filtrar por status", async () => {
      (paymentService.getPayments as jest.Mock).mockResolvedValue({
        payments: [],
        total: 0,
      });

      const request = new NextRequest("http://localhost/api/payments?status=PENDING", {
        method: "GET",
        headers: {},
      }) as any;

      await GET(request);

      expect(paymentService.getPayments).toHaveBeenCalledWith(
        expect.objectContaining({
          status: PaymentStatus.PENDING,
        })
      );
    });

    it("debe usar paginacion por defecto", async () => {
      (paymentService.getPayments as jest.Mock).mockResolvedValue({
        payments: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      });

      const request = new NextRequest("http://localhost/api/payments", {
        method: "GET",
        headers: {},
      }) as any;

      const response = await GET(request);
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.success).toBe(true);
      expect(paymentService.getPayments).toHaveBeenCalled();
    });

    it("debe rechazar si no esta autenticado", async () => {
      const { NextResponse } = require("next/server");
      (withAuth as jest.Mock).mockResolvedValue({
        success: false,
        error: "No autorizado",
        response: NextResponse.json(
          {
            success: false,
            error: "No autorizado",
          },
          { status: 401 }
        ),
      });

      const request = new NextRequest("http://localhost/api/payments", {
        method: "GET",
        headers: {},
      }) as any;

      const response = await GET(request);

      expect(response.status).toBe(401);
      expect(paymentService.getPayments).not.toHaveBeenCalled();
    });

    it("debe manejar errores de base de datos", async () => {
      (paymentService.getPayments as jest.Mock).mockRejectedValue(new Error("Database error"));

      const request = new NextRequest("http://localhost/api/payments", {
        method: "GET",
        headers: {},
      }) as any;

      const response = await GET(request);
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body.success).toBe(false);
    });
  });

  describe("POST", () => {
    it("debe crear pago correctamente", async () => {
      const mockPayment = {
        id: "payment-1",
        orderId: "order-1",
        amount: 100000,
        currency: "COP",
        status: PaymentStatus.PENDING,
        provider: PaymentProvider.MERCADOPAGO,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        order: {
          user: {
            id: "user-1",
            name: "Test User",
            customId: "USST-000001",
            email: "test@example.com",
          },
        },
      };

      (paymentService.createPayment as jest.Mock).mockResolvedValue(mockPayment);

      const request = new NextRequest("http://localhost/api/payments", {
        method: "POST",
        body: JSON.stringify({
          orderId: "order-1",
          amount: 100000,
          currency: "COP",
          provider: PaymentProvider.MERCADOPAGO,
          paymentMethod: PaymentMethod.CREDIT_CARD,
          description: "Test payment",
          payerEmail: "test@example.com",
          payerIdentification: {
            type: "CC",
            number: "1234567890",
          },
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(body.success).toBe(true);
      expect(body.data).toBeDefined();
      expect(paymentService.createPayment).toHaveBeenCalled();
    });

    it("debe rechazar si falta orderId", async () => {
      const request = new NextRequest("http://localhost/api/payments", {
        method: "POST",
        body: JSON.stringify({
          amount: 100000,
          provider: PaymentProvider.MERCADOPAGO,
          paymentMethod: PaymentMethod.CREDIT_CARD,
          description: "Test payment",
          payerEmail: "test@example.com",
          payerIdentification: {
            type: "CC",
            number: "1234567890",
          },
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.success).toBe(false);
      expect(paymentService.createPayment).not.toHaveBeenCalled();
    });

    it("debe rechazar si amount es negativo", async () => {
      const request = new NextRequest("http://localhost/api/payments", {
        method: "POST",
        body: JSON.stringify({
          orderId: "order-1",
          amount: -100, // Negativo
          provider: PaymentProvider.MERCADOPAGO,
          paymentMethod: PaymentMethod.CREDIT_CARD,
          description: "Test payment",
          payerEmail: "test@example.com",
          payerIdentification: {
            type: "CC",
            number: "1234567890",
          },
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.success).toBe(false);
    });

    it("debe rechazar si email es invalido", async () => {
      const request = new NextRequest("http://localhost/api/payments", {
        method: "POST",
        body: JSON.stringify({
          orderId: "order-1",
          amount: 100000,
          provider: PaymentProvider.MERCADOPAGO,
          paymentMethod: PaymentMethod.CREDIT_CARD,
          description: "Test payment",
          payerEmail: "invalid-email", // Email inválido
          payerIdentification: {
            type: "CC",
            number: "1234567890",
          },
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.success).toBe(false);
    });

    it("debe rechazar si no esta autenticado", async () => {
      const { NextResponse } = require("next/server");
      (withAuth as jest.Mock).mockResolvedValue({
        success: false,
        error: "No autorizado",
        response: NextResponse.json(
          {
            success: false,
            error: "No autorizado",
          },
          { status: 401 }
        ),
      });

      const request = new NextRequest("http://localhost/api/payments", {
        method: "POST",
        body: JSON.stringify({
          orderId: "order-1",
          amount: 100000,
          provider: PaymentProvider.MERCADOPAGO,
          paymentMethod: PaymentMethod.CREDIT_CARD,
          description: "Test payment",
          payerEmail: "test@example.com",
          payerIdentification: {
            type: "CC",
            number: "1234567890",
          },
        }),
        headers: {},
      }) as any;

      const response = await POST(request);

      expect(response.status).toBe(401);
      expect(paymentService.createPayment).not.toHaveBeenCalled();
    });

    it("debe manejar errores al crear pago", async () => {
      (paymentService.createPayment as jest.Mock).mockRejectedValue(
        new Error("Error creating payment")
      );

      const request = new NextRequest("http://localhost/api/payments", {
        method: "POST",
        body: JSON.stringify({
          orderId: "order-1",
          amount: 100000,
          provider: PaymentProvider.MERCADOPAGO,
          paymentMethod: PaymentMethod.CREDIT_CARD,
          description: "Test payment",
          payerEmail: "test@example.com",
          payerIdentification: {
            type: "CC",
            number: "1234567890",
          },
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body.success).toBe(false);
    });
  });
});
