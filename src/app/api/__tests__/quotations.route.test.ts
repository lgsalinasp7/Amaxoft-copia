/**
 * Tests unitarios para /api/quotations
 * Valida endpoints de cotizaciones
 */

// Mock NextRequest ANTES de importar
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
    nextUrl: {
      searchParams: {
        get: jest.fn((key) => {
          const urlObj = new URL(typeof url === "string" ? url : url.toString());
          return urlObj.searchParams.get(key);
        }),
      },
    },
  })),
  NextResponse: {
    json: jest.fn((data, init) => {
      const response = {
        status: init?.status || 200,
        json: async () => data,
        headers: new Headers(),
      };
      return response;
    }),
  },
}));

import { GET, POST } from "../quotations/route";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit } from "@/lib/middleware-modules/rate-limit";
import { quotationService } from "@/services/quotationService";
import { QuotationStatus } from "@prisma/client";
import { handleApiError } from "@/lib/error-handler";

jest.mock("@/lib/middleware-modules/auth", () => ({
  withAuth: jest.fn(async (request, options) => {
    // Por defecto, autenticación exitosa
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
    },
  },
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
    },
    advisor: {
      findFirst: jest.fn(),
    },
  },
}));

jest.mock("@/services/quotationService", () => ({
  quotationService: {
    generateConsecutiveNumber: jest.fn(),
    calculatePricing: jest.fn(),
    getQuotations: jest.fn(),
    createQuotation: jest.fn(),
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
  const { QuotationStatus } = require("@prisma/client");
  return {
    validateQuery: jest.fn(async (request, schema) => {
      const url = new URL(request.url);
      const queryParams: any = {};
      url.searchParams.forEach((value, key) => {
        // Convertir status string a enum si existe
        if (key === "status" && value) {
          queryParams[key] = QuotationStatus[value as keyof typeof QuotationStatus] || value;
        } else {
          queryParams[key] = value;
        }
      });
      try {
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
              details: error.issues,
            },
            { status: 400 }
          ),
        };
      }
    }),
    validateBody: jest.fn(async (request, schema) => {
      const body = await request.json();
      try {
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
              details: error.issues,
            },
            { status: 400 }
          ),
        };
      }
    }),
  };
});

jest.mock("@/lib/middleware-modules/audit", () => ({
  logDataChange: jest.fn(),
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

describe("/api/quotations", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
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
    it("debe listar cotizaciones con filtros", async () => {
      const mockQuotations = {
        quotations: [
          {
            id: "quotation-1",
            consecutiveNumber: "COT-000001",
            status: QuotationStatus.PENDING,
            clientName: "Test Client",
            clientEmail: "test@example.com",
            total: 100000,
          },
        ],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      (quotationService.getQuotations as jest.Mock).mockResolvedValue(mockQuotations);

      const request = new NextRequest(
        "http://localhost/api/quotations?status=PENDING&page=1&limit=10",
        {
          method: "GET",
          headers: {},
        }
      ) as any;

      const response = await GET(request);
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.success).toBe(true);
      expect(body.data.quotations).toHaveLength(1);
      expect(body.data.total).toBe(1);
    });

    it("debe filtrar por userId", async () => {
      (quotationService.getQuotations as jest.Mock).mockResolvedValue({
        quotations: [],
        total: 0,
      });

      const request = new NextRequest("http://localhost/api/quotations?userId=user-1", {
        method: "GET",
        headers: {},
      }) as any;

      await GET(request);

      expect(quotationService.getQuotations).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user-1",
        }),
        expect.any(Object)
      );
    });

    it("debe filtrar por status", async () => {
      (quotationService.getQuotations as jest.Mock).mockResolvedValue({
        quotations: [],
        total: 0,
      });

      const request = new NextRequest("http://localhost/api/quotations?status=APPROVED", {
        method: "GET",
        headers: {},
      }) as any;

      await GET(request);

      expect(quotationService.getQuotations).toHaveBeenCalledWith(
        expect.objectContaining({
          status: QuotationStatus.APPROVED,
        }),
        expect.any(Object)
      );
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

      const request = new NextRequest("http://localhost/api/quotations", {
        method: "GET",
        headers: {},
      }) as any;

      const response = await GET(request);

      expect(response.status).toBe(401);
      expect(quotationService.getQuotations).not.toHaveBeenCalled();
    });

    it("debe manejar errores de base de datos", async () => {
      (quotationService.getQuotations as jest.Mock).mockRejectedValue(new Error("Database error"));

      const request = new NextRequest("http://localhost/api/quotations", {
        method: "GET",
        headers: {},
      }) as any;

      const response = await GET(request);

      expect(handleApiError).toHaveBeenCalled();
      expect(response.status).toBe(500);
    });
  });

  describe("POST", () => {
    it("debe crear cotizacion con membresia", async () => {
      const mockQuotation = {
        id: "quotation-1",
        consecutiveNumber: "COT-000001",
        status: QuotationStatus.PENDING,
        userId: "user-1",
        membershipId: "membership-1",
        contractPlanId: "plan-1",
        total: 100000,
      };

      (quotationService.generateConsecutiveNumber as jest.Mock).mockResolvedValue("COT-000001");
      (quotationService.calculatePricing as jest.Mock).mockResolvedValue({
        membershipPrice: 960000,
        membershipDiscount: 48000,
        contractDiscount: 0,
        subtotalProducts: 0,
        subtotalServices: 0,
        subtotal: 960000,
        taxes: 182400,
        finalTotal: 912000,
        grandTotal: 1094400,
      });
      (prisma.quotation.create as jest.Mock).mockResolvedValue(mockQuotation);

      const request = new NextRequest("http://localhost/api/quotations", {
        method: "POST",
        body: JSON.stringify({
          userId: "user-1",
          membershipId: "membership-1",
          contractPlanId: "plan-1",
          products: [],
          services: [],
          clientName: "Test Client",
          clientEmail: "test@example.com",
          clientPhone: "3001234567",
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(body.success).toBe(true);
      expect(body.data).toBeDefined();
      expect(quotationService.createQuotation).toHaveBeenCalled();
    });

    it("debe crear cotizacion sin membresia con productos", async () => {
      const mockQuotation = {
        id: "quotation-1",
        consecutiveNumber: "COT-000001",
        status: QuotationStatus.PENDING,
        userId: "user-1",
        membershipId: null,
        contractPlanId: null,
        total: 100000,
      };

      (quotationService.generateConsecutiveNumber as jest.Mock).mockResolvedValue("COT-000001");
      (quotationService.calculatePricing as jest.Mock).mockResolvedValue({
        membershipPrice: 0,
        membershipDiscount: 0,
        contractDiscount: 0,
        subtotalProducts: 100000,
        subtotalServices: 0,
        subtotal: 100000,
        taxes: 19000,
        finalTotal: 100000,
        grandTotal: 119000,
      });
      (prisma.quotation.create as jest.Mock).mockResolvedValue(mockQuotation);

      const request = new NextRequest("http://localhost/api/quotations", {
        method: "POST",
        body: JSON.stringify({
          userId: "user-1",
          products: [
            {
              productId: "product-1",
              quantity: 1,
              unitPrice: 100000,
            },
          ],
          clientName: "Test Client",
          clientEmail: "test@example.com",
          clientPhone: "3001234567",
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(body.success).toBe(true);
      expect(quotationService.createQuotation).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user-1",
          products: expect.arrayContaining([
            expect.objectContaining({
              productId: "product-1",
              quantity: 1,
              unitPrice: 100000,
            }),
          ]),
        })
      );
    });

    it("debe rechazar si falta userId", async () => {
      const request = new NextRequest("http://localhost/api/quotations", {
        method: "POST",
        body: JSON.stringify({
          products: [
            {
              productId: "product-1",
              quantity: 1,
              unitPrice: 100000,
            },
          ],
          clientName: "Test Client",
          clientEmail: "test@example.com",
          clientPhone: "3001234567",
        }),
        headers: {},
      }) as any;

      const response = await POST(request);

      expect(response.status).toBe(400);
      expect(handleApiError).toHaveBeenCalled();
    });

    it("debe rechazar si hay membresia pero falta contractPlanId", async () => {
      const request = new NextRequest("http://localhost/api/quotations", {
        method: "POST",
        body: JSON.stringify({
          userId: "user-1",
          membershipId: "membership-1",
          // Falta contractPlanId
          products: [],
          clientName: "Test Client",
          clientEmail: "test@example.com",
          clientPhone: "3001234567",
        }),
        headers: {},
      }) as any;

      const response = await POST(request);

      expect(response.status).toBe(400);
    });

    it("debe rechazar si no hay membresia y no hay productos", async () => {
      const request = new NextRequest("http://localhost/api/quotations", {
        method: "POST",
        body: JSON.stringify({
          userId: "user-1",
          products: [], // Sin productos
          clientName: "Test Client",
          clientEmail: "test@example.com",
          clientPhone: "3001234567",
        }),
        headers: {},
      }) as any;

      const response = await POST(request);

      expect(response.status).toBe(400);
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

      const request = new NextRequest("http://localhost/api/quotations", {
        method: "POST",
        body: JSON.stringify({
          userId: "user-1",
          products: [
            {
              productId: "product-1",
              quantity: 1,
              unitPrice: 100000,
            },
          ],
          clientName: "Test Client",
          clientEmail: "test@example.com",
          clientPhone: "3001234567",
        }),
        headers: {},
      }) as any;

      const response = await POST(request);

      expect(response.status).toBe(401);
      expect(quotationService.createQuotation).not.toHaveBeenCalled();
    });

    it("debe manejar errores al crear cotizacion", async () => {
      (quotationService.createQuotation as jest.Mock).mockRejectedValue(
        new Error("Error creating quotation")
      );

      const request = new NextRequest("http://localhost/api/quotations", {
        method: "POST",
        body: JSON.stringify({
          userId: "user-1",
          products: [
            {
              productId: "product-1",
              quantity: 1,
              unitPrice: 100000,
            },
          ],
          clientName: "Test Client",
          clientEmail: "test@example.com",
          clientPhone: "3001234567",
        }),
        headers: {},
      }) as any;

      const response = await POST(request);

      expect(handleApiError).toHaveBeenCalled();
      expect(response.status).toBe(500);
    });
  });
});
