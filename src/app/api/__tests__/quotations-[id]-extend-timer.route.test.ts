/**
 * Tests unitarios para /api/quotations/[id]/extend-timer
 * Valida extensión de timer de cotizaciones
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

import { POST } from "../quotations/[id]/extend-timer/route";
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
    advisorQuotation: {
      findFirst: jest.fn(),
    },
  },
}));

jest.mock("@/services/timerService", () => ({
  TimerService: {
    extendTimer: jest.fn(),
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
  },
}));

describe("/api/quotations/[id]/extend-timer", () => {
  beforeEach(() => {
    jest.clearAllMocks();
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

  it("debe extender timer exitosamente", async () => {
    const mockQuotation = {
      id: "quotation-1",
      consecutiveNumber: "COT-000001",
      advisorQuotations: [
        {
          advisor: {
            user: {
              name: "Test Advisor",
              customId: "ASIN-000001",
            },
          },
        },
      ],
    };

    const mockAssignment = {
      id: "assignment-1",
      timerExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (TimerService.extendTimer as jest.Mock).mockResolvedValue(undefined);
    (prisma.advisorQuotation.findFirst as jest.Mock).mockResolvedValue(mockAssignment);

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/extend-timer", {
      method: "POST",
      body: JSON.stringify({
        reason: "Cliente solicitó tiempo adicional",
      }),
      headers: {},
    }) as any;

    const response = await POST(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toContain("extendido exitosamente");
    expect(TimerService.extendTimer).toHaveBeenCalledWith(
      "quotation-1",
      "admin-1",
      "Cliente solicitó tiempo adicional"
    );
  });

  it("debe rechazar si no está autenticado", async () => {
    const { NextResponse } = require("next/server");
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 }),
    });

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/extend-timer", {
      method: "POST",
      body: JSON.stringify({
        reason: "Test reason",
      }),
      headers: {},
    }) as any;

    const response = await POST(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });

    expect(response.status).toBe(401);
  });

  it("debe rechazar si no tiene permisos", async () => {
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

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/extend-timer", {
      method: "POST",
      body: JSON.stringify({
        reason: "Test reason",
      }),
      headers: {},
    }) as any;

    const response = await POST(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body.success).toBe(false);
    expect(body.error).toContain("permisos");
  });

  it("debe rechazar cotización no encontrada", async () => {
    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/quotations/nonexistent/extend-timer", {
      method: "POST",
      body: JSON.stringify({
        reason: "Test reason",
      }),
      headers: {},
    }) as any;

    const response = await POST(request, {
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

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/extend-timer", {
      method: "POST",
      body: JSON.stringify({
        reason: "Test reason",
      }),
      headers: {},
    }) as any;

    const response = await POST(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toContain("no está asignada");
  });

  it("debe rechazar razón vacía", async () => {
    const request = new NextRequest("http://localhost/api/quotations/quotation-1/extend-timer", {
      method: "POST",
      body: JSON.stringify({
        reason: "",
      }),
      headers: {},
    }) as any;

    const response = await POST(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toContain("inválidos");
  });

  it("debe rechazar parámetros inválidos", async () => {
    const request = new NextRequest("http://localhost/api/quotations//extend-timer", {
      method: "POST",
      body: JSON.stringify({
        reason: "Test reason",
      }),
      headers: {},
    }) as any;

    const response = await POST(request, {
      params: Promise.resolve({ id: "" }),
    });
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
  });

  it("debe manejar errores de base de datos", async () => {
    (prisma.quotation.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/quotations/quotation-1/extend-timer", {
      method: "POST",
      body: JSON.stringify({
        reason: "Test reason",
      }),
      headers: {},
    }) as any;

    const response = await POST(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
