/**
 * Tests unitarios para /api/auth/me route.ts
 * Valida endpoint de informacion del usuario actual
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
    })),
    NextResponse: MockNextResponse,
  };
});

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

jest.mock("@/lib/user-transformers", () => ({
  USER_BASIC_SELECT: {
    id: true,
    email: true,
    name: true,
    role: true,
    customId: true,
    currentMembershipId: true,
    companyName: true,
    profilePhoto: true,
    hasCompletedPurchase: true,
    purchaseDate: true,
    membershipId: true,
    isActive: true,
    createdAt: true,
  },
  createUserResponse: jest.fn((user) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    customId: user.customId,
    currentMembershipId: user.currentMembershipId,
    companyName: user.companyName,
    profilePhoto: user.profilePhoto,
    hasCompletedPurchase: user.hasCompletedPurchase,
    purchaseDate: user.purchaseDate,
    membershipId: user.membershipId,
    isActive: user.isActive,
    createdAt: user.createdAt,
  })),
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock("@/lib/error-handler", () => ({
  handleApiError: jest.fn((error) => {
    const { NextResponse } = require("next/server");
    const message = error?.message || error?.error || "Error interno";
    let status = error?.statusCode || error?.status || 500;

    // Replicar deteccion de tipo de error del handleApiError real
    if (message.includes("no encontrado") || message.includes("Not found")) {
      status = 404;
    } else if (message.includes("no autenticado") || message.includes("Unauthorized")) {
      status = 401;
    }

    return NextResponse.json({ success: false, error: message }, { status });
  }),
}));

jest.mock("@/lib/constants/roles", () => ({
  ALLOWED_AUTH_ROLES: ["USST", "USPR", "USPL"],
}));

import { GET } from "../auth/me/route";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit } from "@/lib/middleware-modules/rate-limit";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { UserRole } from "@prisma/client";

describe("/api/auth/me", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe retornar informacion del usuario autenticado", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: UserRole.USST,
      customId: "USST-001",
      currentMembershipId: null,
      companyName: null,
      profilePhoto: null,
      hasCompletedPurchase: false,
      purchaseDate: null,
      membershipId: null,
      isActive: true,
      createdAt: new Date(),
      profileCompleted: false,
      profile: null,
    };

    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "user-1",
          email: "test@example.com",
        },
      },
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const request = new NextRequest("http://localhost/api/auth/me");
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.user).toBeDefined();
    expect(body.data.user.id).toBe("user-1");
    expect(body.data.user.email).toBe("test@example.com");
  });

  it("debe retornar 401 si no esta autenticado", async () => {
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
    (withAuth as jest.Mock).mockResolvedValue({
      success: false,
      response: {
        status: 401,
        json: async () => ({ success: false, error: "No autorizado" }),
      },
    });

    const request = new NextRequest("http://localhost/api/auth/me");
    const response = await GET(request);

    expect(response.status).toBe(401);
  });

  it("debe retornar 404 si usuario no existe en BD", async () => {
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "user-1",
          email: "test@example.com",
        },
      },
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/auth/me");
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toContain("Usuario");
  });

  it("debe incluir informacion de perfil si existe", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: UserRole.USST,
      customId: "USST-001",
      currentMembershipId: null,
      companyName: null,
      profilePhoto: null,
      hasCompletedPurchase: false,
      purchaseDate: null,
      membershipId: null,
      isActive: true,
      createdAt: new Date(),
      profileCompleted: true,
      profile: {
        id: "profile-1",
        profileValidated: true,
      },
    };

    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
    (withAuth as jest.Mock).mockResolvedValue({
      success: true,
      context: {
        user: {
          id: "user-1",
          email: "test@example.com",
        },
      },
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const request = new NextRequest("http://localhost/api/auth/me");
    const response = await GET(request);
    const body = await response.json();

    expect(body.data.user.profile).toBeDefined();
    expect(body.data.user.profile.id).toBe("profile-1");
    expect(body.data.user.profileCompleted).toBe(true);
  });

  it("debe manejar errores correctamente", async () => {
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
    (withAuth as jest.Mock).mockRejectedValue(new Error("DB Error"));

    const request = new NextRequest("http://localhost/api/auth/me");
    const response = await GET(request);

    expect(handleApiError).toHaveBeenCalled();
  });
});
