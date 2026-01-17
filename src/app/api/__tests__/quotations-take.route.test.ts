/**
 * Tests unitarios para /api/quotations/take
 * Valida toma de cotizaciones por asesores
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

import { POST } from "../quotations/take/route";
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
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    advisorQuotation: {
      create: jest.fn(),
    },
    quotationStatusHistory: {
      create: jest.fn(),
    },
    user: {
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

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

describe("/api/quotations/take", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.user.findMany as jest.Mock).mockResolvedValue([]);
  });

  it("debe tomar cotización exitosamente como asesor", async () => {
    const mockUser = {
      id: "advisor-user-1",
      role: "ASIN",
      customId: "ASIN-000001",
      email: "advisor@test.com",
    };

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
      quotation: {
        consecutiveNumber: "COT-000001",
        clientName: "Test Client",
        finalTotal: 100000,
      },
      advisor: {
        user: {
          name: "Test Advisor",
          customId: "ASIN-000001",
        },
      },
    };

    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: { user: mockUser },
    });
    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (prisma.advisor.findFirst as jest.Mock).mockResolvedValue(mockAdvisor);
    (prisma.advisorQuotation.create as jest.Mock).mockResolvedValue(mockAssignment);
    (prisma.quotation.update as jest.Mock).mockResolvedValue({});
    (prisma.quotationStatusHistory.create as jest.Mock).mockResolvedValue({});

    const request = new NextRequest("http://localhost/api/quotations/take", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toContain("tomada exitosamente");
    expect(prisma.advisorQuotation.create).toHaveBeenCalled();
  });

  it("debe crear perfil de asesor temporal para administradores", async () => {
    const mockUser = {
      id: "admin-user-1",
      role: "ADM1",
      customId: "ADM1-000001",
      email: "admin@test.com",
    };

    const mockQuotation = {
      id: "quotation-1",
      status: QuotationStatus.OPEN,
      advisorQuotations: [],
    };

    const mockAdvisor = {
      id: "advisor-1",
      isActive: true,
      user: {
        name: "Admin User",
        customId: "ADM1-000001",
      },
    };

    const mockAssignment = {
      id: "assignment-1",
      assignedAt: new Date(),
      timerExpiresAt: new Date(),
      quotation: {
        consecutiveNumber: "COT-000001",
      },
      advisor: {
        user: {
          name: "Admin User",
          customId: "ADM1-000001",
        },
      },
    };

    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: { user: mockUser },
    });
    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    (prisma.advisor.findFirst as jest.Mock)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(mockAdvisor);
    (prisma.advisor.create as jest.Mock).mockResolvedValue(mockAdvisor);
    (prisma.advisorQuotation.create as jest.Mock).mockResolvedValue(mockAssignment);
    (prisma.quotation.update as jest.Mock).mockResolvedValue({});
    (prisma.quotationStatusHistory.create as jest.Mock).mockResolvedValue({});

    const request = new NextRequest("http://localhost/api/quotations/take", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(prisma.advisor.create).toHaveBeenCalled();
  });

  it("debe rechazar si no está autenticado", async () => {
    const { NextResponse } = require("next/server");
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 }),
    });

    const request = new NextRequest("http://localhost/api/quotations/take", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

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

    const request = new NextRequest("http://localhost/api/quotations/take", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body.success).toBe(false);
  });

  it("debe rechazar cotización no encontrada", async () => {
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "advisor-user-1",
          role: "ASIN",
          customId: "ASIN-000001",
        },
      },
    });
    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/quotations/take", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "nonexistent",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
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

    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "advisor-user-1",
          role: "ASIN",
          customId: "ASIN-000001",
        },
      },
    });
    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

    const request = new NextRequest("http://localhost/api/quotations/take", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.success).toBe(false);
    expect(body.error).toContain("ya está asignada");
  });

  it("debe rechazar si asesor no tiene perfil activo", async () => {
    const mockUser = {
      id: "advisor-user-1",
      role: "ASIN",
      customId: "ASIN-000001",
      email: "advisor@test.com",
    };

    const mockQuotation = {
      id: "quotation-1",
      consecutiveNumber: "COT-000001",
      status: QuotationStatus.OPEN,
      advisorQuotations: [],
    };

    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: { user: mockUser },
    });
    (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
    // Para asesores (ASIN/ASEX), findFirst debe retornar null si no tienen perfil
    // Resetear el mock antes de configurarlo
    (prisma.advisor.findFirst as jest.Mock).mockReset();
    (prisma.advisor.findFirst as jest.Mock).mockResolvedValue(null);
    // Asegurar que create no se llame
    (prisma.advisor.create as jest.Mock).mockReset();
    (prisma.advisorQuotation.create as jest.Mock).mockReset();
    (prisma.quotation.update as jest.Mock).mockReset();
    (prisma.quotationStatusHistory.create as jest.Mock).mockReset();

    const request = new NextRequest("http://localhost/api/quotations/take", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toContain("perfil de asesor");
    // Verificar que findFirst fue llamado para buscar el perfil
    expect(prisma.advisor.findFirst).toHaveBeenCalled();
    // Verificar que no se intentó crear un perfil (solo para admins)
    expect(prisma.advisor.create).not.toHaveBeenCalled();
    // Verificar que no se creó ninguna asignación
    expect(prisma.advisorQuotation.create).not.toHaveBeenCalled();
  });

  it("debe rechazar datos inválidos", async () => {
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "advisor-user-1",
          role: "ASIN",
          customId: "ASIN-000001",
        },
      },
    });

    const request = new NextRequest("http://localhost/api/quotations/take", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
  });

  it("debe manejar errores de base de datos", async () => {
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "advisor-user-1",
          role: "ASIN",
          customId: "ASIN-000001",
        },
      },
    });
    (prisma.quotation.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/quotations/take", {
      method: "POST",
      body: JSON.stringify({
        quotationId: "quotation-1",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
