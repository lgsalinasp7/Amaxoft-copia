/**
 * Tests unitarios para /api/quotations/user
 * Valida obtención de cotizaciones del usuario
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

import { GET } from "../quotations/user/route";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAuthToken } from "@/lib/jwt-utils";
import { handleApiError } from "@/lib/error-handler";
import { cookies } from "next/headers";

jest.mock("next/headers", () => ({
  cookies: jest.fn(),
}));

jest.mock("@/lib/jwt-utils", () => ({
  verifyAuthToken: jest.fn(),
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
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

jest.mock("@/lib/errors", () => ({
  createError: {
    unauthorized: jest.fn((message: string) => {
      const error = new Error(message);
      (error as any).statusCode = 401;
      return error;
    }),
  },
  ErrorCode: {
    UNAUTHORIZED: "UNAUTHORIZED",
  },
}));

describe("/api/quotations/user", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe obtener cotizaciones del usuario exitosamente", async () => {
    const mockQuotations = [
      {
        id: "quotation-1",
        consecutiveNumber: "COT-000001",
        membership: null,
        contractPlan: null,
        quotationItems: [],
        quotationServiceItems: [],
        advisorQuotations: [],
      },
    ];

    const mockCookieStore = {
      get: jest.fn((name: string) => {
        if (name === "accessToken") {
          return { value: "valid-token" };
        }
        return undefined;
      }),
    };

    (cookies as jest.Mock).mockResolvedValue(mockCookieStore);
    (verifyAuthToken as jest.Mock).mockReturnValue({ userId: "user-1" });
    (prisma.quotation.findMany as jest.Mock).mockResolvedValue(mockQuotations);

    const request = new NextRequest("http://localhost/api/quotations/user", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.quotations).toHaveLength(1);
    expect(body.data.total).toBe(1);
    expect(prisma.quotation.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      include: expect.any(Object),
      orderBy: { createdAt: "desc" },
    });
  });

  it("debe rechazar si no hay token", async () => {
    const mockCookieStore = {
      get: jest.fn(() => undefined),
    };

    (cookies as jest.Mock).mockResolvedValue(mockCookieStore);

    const request = new NextRequest("http://localhost/api/quotations/user", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(401);
  });

  it("debe rechazar token inválido", async () => {
    const mockCookieStore = {
      get: jest.fn((name: string) => {
        if (name === "accessToken") {
          return { value: "invalid-token" };
        }
        return undefined;
      }),
    };

    (cookies as jest.Mock).mockResolvedValue(mockCookieStore);
    (verifyAuthToken as jest.Mock).mockReturnValue(null);

    const request = new NextRequest("http://localhost/api/quotations/user", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(401);
  });

  it("debe retornar array vacío si no hay cotizaciones", async () => {
    const mockCookieStore = {
      get: jest.fn((name: string) => {
        if (name === "accessToken") {
          return { value: "valid-token" };
        }
        return undefined;
      }),
    };

    (cookies as jest.Mock).mockResolvedValue(mockCookieStore);
    (verifyAuthToken as jest.Mock).mockReturnValue({ userId: "user-1" });
    (prisma.quotation.findMany as jest.Mock).mockResolvedValue([]);

    const request = new NextRequest("http://localhost/api/quotations/user", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.quotations).toHaveLength(0);
    expect(body.data.total).toBe(0);
  });

  it("debe manejar errores de base de datos", async () => {
    const mockCookieStore = {
      get: jest.fn((name: string) => {
        if (name === "accessToken") {
          return { value: "valid-token" };
        }
        return undefined;
      }),
    };

    (cookies as jest.Mock).mockResolvedValue(mockCookieStore);
    (verifyAuthToken as jest.Mock).mockReturnValue({ userId: "user-1" });
    (prisma.quotation.findMany as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/quotations/user", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
