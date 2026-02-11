/**
 * Tests unitarios para /api/auth/login
 * Valida autenticacion de usuarios
 */

// Mock NextRequest ANTES de importar
jest.mock("next/server", () => ({
  NextRequest: jest.fn((url, init) => ({
    url: typeof url === "string" ? url : url.toString(),
    method: init?.method || "GET",
    headers: {
      get: jest.fn((name) => {
        if (name === "x-request-id") return init?.headers?.["x-request-id"] || null;
        if (name === "x-forwarded-for") return init?.headers?.["x-forwarded-for"] || "127.0.0.1";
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
      return response;
    }),
  },
}));

import { POST } from "../auth/login/route";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withDevFriendlyRateLimit } from "@/lib/middleware-modules/rate-limit";
import { generateAuthToken } from "@/lib/jwt-utils";
import { setAuthCookie } from "@/lib/auth-cookies";
import { createLoginAuditLog } from "@/lib/audit-helpers";
import { createUserResponse, createTokenPayload } from "@/lib/user-transformers";
import { handleApiError } from "@/lib/error-handler";
import { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock("@/lib/middleware-modules/rate-limit", () => ({
  withDevFriendlyRateLimit: jest.fn(),
  RateLimitMiddleware: {
    CONFIGS: {
      AUTH: {},
    },
  },
}));

jest.mock("@/lib/jwt-utils", () => ({
  generateAuthToken: jest.fn(),
}));

jest.mock("@/lib/auth-cookies", () => ({
  setAuthCookie: jest.fn(),
  getCookieExpirationDate: jest.fn(() => new Date("2024-12-31")),
}));

jest.mock("@/lib/audit-helpers", () => ({
  createLoginAuditLog: jest.fn(),
}));

jest.mock("@/lib/user-transformers", () => ({
  createUserResponse: jest.fn((user) => user),
  createTokenPayload: jest.fn((user) => ({ userId: user.id, email: user.email })),
}));

jest.mock("@/lib/error-handler", () => ({
  handleApiError: jest.fn((error: any) => {
    const { NextResponse } = require("next/server");
    // Manejar errores de Zod (validación)
    if (error?.name === "ZodError" || error?.issues) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos inválidos",
        },
        { status: 400 }
      );
    }
    // Manejar errores con statusCode (AppError)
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

jest.mock("bcryptjs", () => ({
  compare: jest.fn(),
}));

describe("/api/auth/login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withDevFriendlyRateLimit as jest.Mock).mockResolvedValue({ success: true });
  });

  it("debe autenticar usuario con credenciales validas", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: UserRole.USST,
      customId: "USST-000001",
      password: "hashedPassword",
      isActive: true,
      currentMembershipId: null,
      companyName: null,
      profilePhoto: null,
      hasCompletedPurchase: false,
      purchaseDate: null,
      membershipId: null,
      createdAt: new Date(),
      profile: null,
      advisor: null,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (generateAuthToken as jest.Mock).mockReturnValue("mock-token");
    (createLoginAuditLog as jest.Mock).mockResolvedValue(undefined);

    const request = new NextRequest("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.user).toBeDefined();
    expect(body.data.user.email).toBe("test@example.com");
    expect(generateAuthToken).toHaveBeenCalled();
    expect(setAuthCookie).toHaveBeenCalled();
    expect(createLoginAuditLog).toHaveBeenCalled();
  });

  it("debe rechazar login con email invalido", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "nonexistent@example.com",
        password: "password123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error).toContain("Correo no registrado");
  });

  it("debe rechazar login con password incorrecta", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: UserRole.USST,
      password: "hashedPassword",
      isActive: true,
      profile: null,
      advisor: null,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    const request = new NextRequest("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "wrongpassword",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error).toContain("Contraseña incorrecta");
  });

  it("debe rechazar login con usuario inactivo", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: UserRole.USST,
      password: "hashedPassword",
      isActive: false,
      profile: null,
      advisor: null,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const request = new NextRequest("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error).toContain("Cuenta inactiva");
  });

  it("debe rechazar usuario sin password (requiere restablecimiento)", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: UserRole.USST,
      password: null,
      isActive: true,
      customId: "USST-000001",
      currentMembershipId: null,
      companyName: null,
      profilePhoto: null,
      hasCompletedPurchase: false,
      purchaseDate: null,
      membershipId: null,
      createdAt: new Date(),
      profile: null,
      advisor: null,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const request = new NextRequest("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error).toContain("restablecer");
    expect(generateAuthToken).not.toHaveBeenCalled();
  });

  it("debe rechazar rate limit excedido", async () => {
    const { NextResponse } = require("next/server");
    (withDevFriendlyRateLimit as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json(
        { success: false, error: "Rate limit exceeded" },
        { status: 429 }
      ),
    });

    const request = new NextRequest("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(body.success).toBe(false);
    expect(body.error).toContain("Rate limit");
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it("debe rechazar datos invalidos", async () => {
    const request = new NextRequest("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "invalid-email", // Email inválido
        password: "",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(response.status).toBe(400);
    expect(handleApiError).toHaveBeenCalled();
  });

  it("debe manejar errores de base de datos", async () => {
    (prisma.user.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });

  it("debe incluir informacion de perfil si existe", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: UserRole.USST,
      password: "hashedPassword",
      isActive: true,
      customId: "USST-000001",
      currentMembershipId: null,
      companyName: null,
      profilePhoto: null,
      hasCompletedPurchase: false,
      purchaseDate: null,
      membershipId: null,
      createdAt: new Date(),
      profile: {
        id: "profile-1",
        phone: "3001234567",
      },
      advisor: null,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (generateAuthToken as jest.Mock).mockReturnValue("mock-token");
    (createLoginAuditLog as jest.Mock).mockResolvedValue(undefined);

    const request = new NextRequest("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: "test@example.com" },
      include: {
        profile: true,
        advisor: true,
      },
    });
  });
});
