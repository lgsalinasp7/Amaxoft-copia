/**
 * Tests unitarios para /api/quotations/temporary
 * Valida creación de cotizaciones temporales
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

import { POST } from "../quotations/temporary/route";
import { NextRequest } from "next/server";
import { withRateLimit } from "@/lib/middleware-modules/rate-limit";
import { validateBody } from "@/lib/middleware-modules/validation";
import { quotationService } from "@/services/quotationService";
import { handleApiError } from "@/lib/error-handler";

jest.mock("@/lib/middleware-modules/rate-limit", () => ({
  withRateLimit: jest.fn(),
  RateLimitMiddleware: {
    CONFIGS: {
      GENERAL: {},
    },
  },
}));

jest.mock("@/lib/middleware-modules/validation", () => ({
  validateBody: jest.fn(),
}));

jest.mock("@/services/quotationService", () => ({
  quotationService: {
    createQuotation: jest.fn(),
  },
}));

jest.mock("@/lib/quotation-temporary", () => ({
  getTemporaryQuotationExpiryDate: jest.fn(() => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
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
    child: jest.fn(() => ({
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
    })),
  },
}));

describe("/api/quotations/temporary", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
    (validateBody as jest.Mock).mockResolvedValue({
      success: true,
      data: {
        clientEmail: "test@example.com",
        clientPhone: "3001234567",
        products: [{ productId: "product-1", quantity: 1, unitPrice: 100000 }],
      },
    });
  });

  it("debe crear cotización temporal exitosamente", async () => {
    const mockQuotation = {
      id: "quotation-1",
      consecutiveNumber: "COT-000001",
      clientEmail: "test@example.com",
      clientPhone: "3001234567",
    };

    (quotationService.createQuotation as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/quotations/temporary", {
      method: "POST",
      body: JSON.stringify({
        clientEmail: "test@example.com",
        clientPhone: "3001234567",
        products: [{ productId: "product-1", quantity: 1, unitPrice: 100000 }],
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.quotation).toBeDefined();
    expect(quotationService.createQuotation).toHaveBeenCalled();
  });

  it("debe crear cotización temporal con membresía", async () => {
    const mockQuotation = {
      id: "quotation-1",
      membershipId: "membership-1",
      contractPlanId: "plan-1",
    };

    (validateBody as jest.Mock).mockResolvedValue({
      success: true,
      data: {
        membershipId: "membership-1",
        contractPlanId: "plan-1",
        clientEmail: "test@example.com",
        clientPhone: "3001234567",
        products: [],
      },
    });
    (quotationService.createQuotation as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/quotations/temporary", {
      method: "POST",
      body: JSON.stringify({
        membershipId: "membership-1",
        contractPlanId: "plan-1",
        clientEmail: "test@example.com",
        clientPhone: "3001234567",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
  });

  it("debe rechazar si falta contractPlanId cuando hay membershipId", async () => {
    (validateBody as jest.Mock).mockResolvedValue({
      success: true,
      data: {
        membershipId: "membership-1",
        contractPlanId: null,
        clientEmail: "test@example.com",
        clientPhone: "3001234567",
        products: [],
      },
    });

    const request = new NextRequest("http://localhost/api/quotations/temporary", {
      method: "POST",
      body: JSON.stringify({
        membershipId: "membership-1",
        clientEmail: "test@example.com",
        clientPhone: "3001234567",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toContain("plan de contrato");
  });

  it("debe rechazar rate limit excedido", async () => {
    const { NextResponse } = require("next/server");
    (withRateLimit as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json(
        { success: false, error: "Rate limit exceeded" },
        { status: 429 }
      ),
    });

    const request = new NextRequest("http://localhost/api/quotations/temporary", {
      method: "POST",
      body: JSON.stringify({
        clientEmail: "test@example.com",
        clientPhone: "3001234567",
        products: [{ productId: "product-1", quantity: 1, unitPrice: 100000 }],
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(body.success).toBe(false);
  });

  it("debe rechazar datos inválidos", async () => {
    const { NextResponse } = require("next/server");
    (validateBody as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "Datos inválidos" }, { status: 400 }),
    });

    const request = new NextRequest("http://localhost/api/quotations/temporary", {
      method: "POST",
      body: JSON.stringify({
        clientEmail: "invalid-email",
        clientPhone: "",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
  });

  it("debe manejar errores de servicio", async () => {
    (quotationService.createQuotation as jest.Mock).mockRejectedValue(new Error("Service error"));

    const request = new NextRequest("http://localhost/api/quotations/temporary", {
      method: "POST",
      body: JSON.stringify({
        clientEmail: "test@example.com",
        clientPhone: "3001234567",
        products: [{ productId: "product-1", quantity: 1, unitPrice: 100000 }],
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
