/**
 * Tests unitarios para /api/quotations/[id]/timer
 * Valida obtención de estado del timer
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

import { GET } from "../quotations/[id]/timer/route";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { prisma } from "@/lib/prisma";
import { TimerService } from "@/services/timerService";
import { handleApiError } from "@/lib/error-handler";
import { AdvisorQuotationStatus } from "@prisma/client";

jest.mock("@/lib/middleware-modules/auth", () => ({
  withAuth: jest.fn(),
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock("@/services/timerService", () => ({
  TimerService: {
    calculateTimerStatus: jest.fn(),
    markQuotationAsExpired: jest.fn(),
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

describe("/api/quotations/[id]/timer", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "user-1",
          role: "ASIN",
          customId: "ASIN-000001",
        },
      },
    });
  });

  it("debe obtener estado del timer exitosamente", async () => {
    const mockQuotation = {
      id: "quotation-1",
      consecutiveNumber: "COT-000001",
      status: "ASSIGNED",
      advisorQuotations: [
        {
          assignedAt: new Date(),
          timerExpiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000),
          advisor: {
            user: {
              name: "Test Advisor",
              customId: "ASIN-000001",
            },
          },
        },
      ],
    };

    const mockTimerStatus = {
      status: "GREEN",
      timeRemaining: "12 horas 0 minutos",
      hoursRemaining: 12,
      minutesRemaining: 0,
      isExpired: false,
      alertLevel: 1,
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (TimerService.calculateTimerStatus as jest.Mock).mockReturnValue(mockTimerStatus);

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/timer", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("GREEN");
    expect(body.data.hoursRemaining).toBe(12);
  });

  it("debe marcar como expirada si el timer expiró", async () => {
    const mockQuotation = {
      id: "quotation-1",
      consecutiveNumber: "COT-000001",
      status: "ASSIGNED",
      advisorQuotations: [
        {
          assignedAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
          timerExpiresAt: new Date(Date.now() - 60 * 60 * 1000),
          advisor: {
            user: {
              name: "Test Advisor",
              customId: "ASIN-000001",
            },
          },
        },
      ],
    };

    const mockTimerStatus = {
      status: "EXPIRED",
      timeRemaining: "0 horas 0 minutos",
      hoursRemaining: 0,
      minutesRemaining: 0,
      isExpired: true,
      alertLevel: 3,
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (TimerService.calculateTimerStatus as jest.Mock).mockReturnValue(mockTimerStatus);
    (TimerService.markQuotationAsExpired as jest.Mock).mockResolvedValue(undefined);

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/timer", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });

    expect(response.status).toBe(200);
    expect(TimerService.markQuotationAsExpired).toHaveBeenCalled();
  });

  it("debe rechazar si no está autenticado", async () => {
    const { NextResponse } = require("next/server");
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 }),
    });

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/timer", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });

    expect(response.status).toBe(401);
  });

  it("debe rechazar cotización no encontrada", async () => {
    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/quotations/nonexistent/timer", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request, {
      params: Promise.resolve({ id: "nonexistent" }),
    });
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toContain("no encontrada");
  });

  it("debe rechazar cotización no asignada", async () => {
    const mockQuotation = {
      id: "quotation-1",
      advisorQuotations: [],
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/timer", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toContain("no está asignada");
  });

  it("debe rechazar parámetros inválidos", async () => {
    const request = new NextRequest("http://localhost/api/quotations//timer", {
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
    (prisma.quotation.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/timer", {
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
