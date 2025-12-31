/**
 * Tests unitarios para /api/auth/forgot-password
 * Valida recuperación de contraseña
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

import { POST } from "../auth/forgot-password/route";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRateLimit } from "@/lib/middleware-modules/rate-limit";
import { EmailService } from "@/services/emailService";
import { generateConfirmationToken } from "@/lib/jwt-utils";
import { handleApiError } from "@/lib/error-handler";
import { UserRole } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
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

jest.mock("@/services/emailService", () => ({
  EmailService: {
    sendPasswordReset: jest.fn(),
  },
}));

jest.mock("@/lib/jwt-utils", () => ({
  generateConfirmationToken: jest.fn(),
}));

jest.mock("@/lib/error-handler", () => ({
  handleApiError: jest.fn((error: any) => {
    const { NextResponse } = require("next/server");
    if (error?.name === "ZodError" || error?.issues) {
      return NextResponse.json(
        {
          success: false,
          error: "Email inválido",
          details: error.issues,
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

describe("/api/auth/forgot-password", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
  });

  it("debe enviar email de recuperación si usuario existe y tiene contraseña", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      password: "hashedPassword",
      customId: "USST-000001",
      role: UserRole.USST,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (generateConfirmationToken as jest.Mock).mockReturnValue("reset-token");
    (EmailService.sendPasswordReset as jest.Mock).mockResolvedValue(undefined);

    const request = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toContain("recibirás un enlace");
    expect(generateConfirmationToken).toHaveBeenCalledWith("user-1", "test@example.com", "1h");
    expect(EmailService.sendPasswordReset).toHaveBeenCalled();
  });

  it("debe retornar éxito aunque usuario no exista (seguridad)", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({
        email: "nonexistent@example.com",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toContain("recibirás un enlace");
    expect(EmailService.sendPasswordReset).not.toHaveBeenCalled();
  });

  it("debe retornar éxito aunque usuario no tenga contraseña (Google OAuth)", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      password: null,
      customId: "USST-000001",
      role: UserRole.USST,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const request = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(EmailService.sendPasswordReset).not.toHaveBeenCalled();
  });

  it("debe rechazar email inválido", async () => {
    const request = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({
        email: "invalid-email",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toBe("Email inválido");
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

    const request = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(body.success).toBe(false);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it("debe manejar errores al enviar email sin fallar el proceso", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      password: "hashedPassword",
      customId: "USST-000001",
      role: UserRole.USST,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (generateConfirmationToken as jest.Mock).mockReturnValue("reset-token");
    (EmailService.sendPasswordReset as jest.Mock).mockRejectedValue(
      new Error("Email service error")
    );

    const request = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
  });

  it("debe manejar errores de base de datos", async () => {
    (prisma.user.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
