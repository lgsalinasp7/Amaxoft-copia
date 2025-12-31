/**
 * Tests unitarios para /api/quotations/[id]/history
 * Valida obtención de historial de cotizaciones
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

import { GET } from "../quotations/[id]/history/route";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit } from "@/lib/middleware-modules/rate-limit";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";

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

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotationStatusHistory: {
      findMany: jest.fn(),
    },
    user: {
      findMany: jest.fn(),
    },
    advisorQuotation: {
      findMany: jest.fn(),
    },
    quotationInteraction: {
      findMany: jest.fn(),
    },
    quotationTask: {
      findMany: jest.fn(),
    },
    quotationPin: {
      findMany: jest.fn(),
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

describe("/api/quotations/[id]/history", () => {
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

  it("debe obtener historial exitosamente", async () => {
    const mockStatusHistory = [
      {
        id: "history-1",
        quotationId: "quotation-1",
        status: "OPEN",
        changedBy: "user-1",
        changedAt: new Date(),
      },
    ];

    const mockUsers = [
      {
        id: "user-1",
        name: "Test User",
        customId: "USST-000001",
      },
    ];

    const mockAdvisorQuotations: any[] = [];
    const mockInteractions: any[] = [];
    const mockTasks: any[] = [];
    const mockPins: any[] = [];

    (prisma.quotationStatusHistory.findMany as jest.Mock).mockResolvedValue(mockStatusHistory);
    (prisma.user.findMany as jest.Mock).mockResolvedValue(mockUsers);
    (prisma.advisorQuotation.findMany as jest.Mock).mockResolvedValue(mockAdvisorQuotations);
    (prisma.quotationInteraction.findMany as jest.Mock).mockResolvedValue(mockInteractions);
    (prisma.quotationTask.findMany as jest.Mock).mockResolvedValue(mockTasks);
    (prisma.quotationPin.findMany as jest.Mock).mockResolvedValue(mockPins);

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/history", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.statusHistory).toBeDefined();
    expect(body.data.advisorQuotations).toBeDefined();
    expect(body.data.interactions).toBeDefined();
    expect(body.data.tasks).toBeDefined();
    expect(body.data.pins).toBeDefined();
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

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/history", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });

    expect(response.status).toBe(429);
  });

  it("debe rechazar si no está autenticado", async () => {
    const { NextResponse } = require("next/server");
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 }),
    });

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/history", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });

    expect(response.status).toBe(401);
  });

  it("debe manejar usuarios no encontrados en historial", async () => {
    const mockStatusHistory = [
      {
        id: "history-1",
        quotationId: "quotation-1",
        status: "OPEN",
        changedBy: "user-unknown",
        changedAt: new Date(),
      },
    ];

    (prisma.quotationStatusHistory.findMany as jest.Mock).mockResolvedValue(mockStatusHistory);
    (prisma.user.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.advisorQuotation.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.quotationInteraction.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.quotationTask.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.quotationPin.findMany as jest.Mock).mockResolvedValue([]);

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/history", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.statusHistory[0].changedByUser.customId).toBe("user-unknown");
  });

  it("debe manejar errores de base de datos", async () => {
    (prisma.quotationStatusHistory.findMany as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/history", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
