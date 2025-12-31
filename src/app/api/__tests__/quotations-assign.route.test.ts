/**
 * Tests unitarios para /api/quotations/assign
 * Valida asignación manual de cotizaciones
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

import { POST } from "../quotations/assign/route";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { AdvisorQuotationStatus, QuotationStatus } from "@prisma/client";

jest.mock("@/lib/middleware-modules/auth", () => ({
  withAuth: jest.fn(),
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    advisor: {
      findUnique: jest.fn(),
    },
    advisorQuotation: {
      create: jest.fn(),
    },
    quotationStatusHistory: {
      create: jest.fn(),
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
  },
}));

describe("/api/quotations/assign", () => {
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

  it("debe asignar cotización exitosamente", async () => {
    const mockQuotation = {
      id: "quotation-1",
      consecutiveNumber: "COT-000001",
      status: QuotationStatus.OPEN,
      advisorQuotations: [],
    };

    const mockAdvisor = {
      id: "advisor-1",
      isActive: true,
      user: {
        name: "Test Advisor",
        customId: "ASIN-000001",
      },
    };

    const mockAssignment = {
      id: "assignment-1",
      assignedAt: new Date(),
      timerExpiresAt: new Date(),
      assignedBy: "admin-1",
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);
    (prisma.advisorQuotation.create as jest.Mock).mockResolvedValue(mockAssignment);
    (prisma.quotation.update as jest.Mock).mockResolvedValue({});
    (prisma.quotationStatusHistory.create as jest.Mock).mockResolvedValue({});

    const request = new NextRequest("http://localhost/api/quotations/assign", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        advisorId: "advisor-1",
        reason: "Asignación manual",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(prisma.advisorQuotation.create).toHaveBeenCalled();
    expect(prisma.quotation.update).toHaveBeenCalledWith({
      where: { id: "quotation-1" },
      data: {
        status: QuotationStatus.ASSIGNED,
        updatedAt: expect.any(Date),
      },
    });
  });

  it("debe rechazar si no está autenticado", async () => {
    const { NextResponse } = require("next/server");
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 }),
    });

    const request = new NextRequest("http://localhost/api/quotations/assign", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        advisorId: "advisor-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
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

    const request = new NextRequest("http://localhost/api/quotations/assign", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        advisorId: "advisor-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body.success).toBe(false);
    expect(body.error).toContain("permisos");
  });

  it("debe rechazar cotización no encontrada", async () => {
    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/quotations/assign", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "nonexistent",
        advisorId: "advisor-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toContain("no encontrada");
  });

  it("debe rechazar cotización ya asignada", async () => {
    const mockQuotation = {
      id: "quotation-1",
      status: QuotationStatus.OPEN,
      advisorQuotations: [
        {
          advisor: {
            user: {
              name: "Existing Advisor",
              customId: "ASIN-000002",
            },
          },
        },
      ],
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/quotations/assign", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        advisorId: "advisor-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.success).toBe(false);
    expect(body.error).toContain("ya está asignada");
  });

  it("debe rechazar asesor no encontrado", async () => {
    const mockQuotation = {
      id: "quotation-1",
      status: QuotationStatus.OPEN,
      advisorQuotations: [],
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/quotations/assign", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        advisorId: "nonexistent",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toContain("Asesor no encontrado");
  });

  it("debe rechazar asesor inactivo", async () => {
    const mockQuotation = {
      id: "quotation-1",
      status: QuotationStatus.OPEN,
      advisorQuotations: [],
    };

    const mockAdvisor = {
      id: "advisor-1",
      isActive: false,
      user: {
        name: "Inactive Advisor",
        customId: "ASIN-000001",
      },
    };

    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);

    const request = new NextRequest("http://localhost/api/quotations/assign", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        advisorId: "advisor-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.success).toBe(false);
    expect(body.error).toContain("inactivo");
  });

  it("debe rechazar datos inválidos", async () => {
    const request = new NextRequest("http://localhost/api/quotations/assign", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "",
        advisorId: "",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toContain("inválidos");
  });

  it("debe manejar errores de base de datos", async () => {
    (prisma.quotation.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/quotations/assign", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
        advisorId: "advisor-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
