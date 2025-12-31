/**
 * Tests unitarios para /api/auth/reset-password
 * Valida restablecimiento de contraseña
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
      return response;
    }),
  },
}));

import { POST } from "../auth/reset-password/route";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRateLimit } from "@/lib/middleware-modules/rate-limit";
import { verifyConfirmationToken } from "@/lib/jwt-utils";
import { handleApiError } from "@/lib/error-handler";
import { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock("@/lib/middleware-modules/rate-limit", () => ({
  withRateLimit: jest.fn(),
  RateLimitMiddleware: {
    CONFIGS: {
      AUTH: {},
    },
  },
}));

jest.mock("@/lib/jwt-utils", () => ({
  verifyConfirmationToken: jest.fn(),
}));

jest.mock("@/lib/error-handler", () => ({
  handleApiError: jest.fn((error: any) => {
    const { NextResponse } = require("next/server");
    if (error?.name === "ZodError" || error?.issues) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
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

jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
}));

describe("/api/auth/reset-password", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
  });

  it("debe restablecer contraseña exitosamente", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      password: "oldHashedPassword",
      role: UserRole.USST,
    };

    const decodedToken = {
      userId: "user-1",
      email: "test@example.com",
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue(decodedToken);
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (bcrypt.hash as jest.Mock).mockResolvedValue("newHashedPassword");
    (prisma.user.update as jest.Mock).mockResolvedValue({
      ...mockUser,
      password: "newHashedPassword",
    });

    const request = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        password: "newPassword123",
        confirmPassword: "newPassword123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toContain("restablecida exitosamente");
    expect(verifyConfirmationToken).toHaveBeenCalledWith("valid-token");
    expect(bcrypt.hash).toHaveBeenCalledWith("newPassword123", 12);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { password: "newHashedPassword" },
    });
  });

  it("debe rechazar token inválido o expirado", async () => {
    (verifyConfirmationToken as jest.Mock).mockReturnValue(null);

    const request = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "invalid-token",
        password: "newPassword123",
        confirmPassword: "newPassword123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.errorCode).toBe("INVALID_TOKEN");
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it("debe rechazar usuario no encontrado", async () => {
    const decodedToken = {
      userId: "user-1",
      email: "test@example.com",
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue(decodedToken);
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        password: "newPassword123",
        confirmPassword: "newPassword123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.errorCode).toBe("USER_NOT_FOUND");
  });

  it("debe rechazar si email no coincide", async () => {
    const mockUser = {
      id: "user-1",
      email: "different@example.com",
      password: "oldHashedPassword",
    };

    const decodedToken = {
      userId: "user-1",
      email: "test@example.com",
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue(decodedToken);
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const request = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        password: "newPassword123",
        confirmPassword: "newPassword123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.errorCode).toBe("INVALID_TOKEN");
  });

  it("debe rechazar usuario OAuth sin contraseña", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      password: null,
    };

    const decodedToken = {
      userId: "user-1",
      email: "test@example.com",
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue(decodedToken);
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const request = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        password: "newPassword123",
        confirmPassword: "newPassword123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.errorCode).toBe("OAUTH_USER");
    expect(body.error).toContain("Google");
  });

  it("debe rechazar contraseñas que no coinciden", async () => {
    const request = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        password: "newPassword123",
        confirmPassword: "differentPassword",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.details).toBeDefined();
  });

  it("debe rechazar contraseña muy corta", async () => {
    const request = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        password: "short",
        confirmPassword: "short",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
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

    const request = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        password: "newPassword123",
        confirmPassword: "newPassword123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(body.success).toBe(false);
  });

  it("debe manejar errores de base de datos", async () => {
    const decodedToken = {
      userId: "user-1",
      email: "test@example.com",
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue(decodedToken);
    (prisma.user.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        password: "newPassword123",
        confirmPassword: "newPassword123",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
