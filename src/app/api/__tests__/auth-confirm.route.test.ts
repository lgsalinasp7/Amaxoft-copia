/**
 * Tests unitarios para /api/auth/confirm
 * Valida confirmación de cuenta de usuario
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

import { GET } from "../auth/confirm/route";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyConfirmationToken } from "@/lib/jwt-utils";
import { createEmailConfirmedAuditLog } from "@/lib/audit-helpers";
import { handleApiError } from "@/lib/error-handler";
import { UserRole } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock("@/lib/jwt-utils", () => ({
  verifyConfirmationToken: jest.fn(),
}));

jest.mock("@/lib/audit-helpers", () => ({
  createEmailConfirmedAuditLog: jest.fn(),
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

describe("/api/auth/confirm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe confirmar cuenta exitosamente", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      customId: "USST-000001",
      isActive: false,
      emailVerified: null,
      role: UserRole.USST,
    };

    const updatedUser = {
      ...mockUser,
      isActive: true,
      emailVerified: new Date(),
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue({
      userId: "user-1",
      email: "test@example.com",
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (prisma.user.update as jest.Mock).mockResolvedValue(updatedUser);
    (createEmailConfirmedAuditLog as jest.Mock).mockResolvedValue(undefined);

    const request = new NextRequest("http://localhost/api/auth/confirm?token=valid-token", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toBe("Cuenta confirmada exitosamente");
    expect(body.data.user.isActive).toBe(true);
    expect(body.data.user.emailVerified).toBeDefined();
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: {
        isActive: true,
        emailVerified: expect.any(Date),
      },
    });
    expect(createEmailConfirmedAuditLog).toHaveBeenCalled();
  });

  it("debe rechazar si falta token", async () => {
    const request = new NextRequest("http://localhost/api/auth/confirm", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toBe("Token de confirmación requerido");
  });

  it("debe rechazar token inválido o expirado", async () => {
    (verifyConfirmationToken as jest.Mock).mockReturnValue(null);

    const request = new NextRequest("http://localhost/api/auth/confirm?token=invalid-token", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toBe("Token inválido o expirado");
  });

  it("debe rechazar usuario no encontrado", async () => {
    (verifyConfirmationToken as jest.Mock).mockReturnValue({
      userId: "user-1",
      email: "test@example.com",
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/auth/confirm?token=valid-token", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toBe("Usuario no encontrado");
  });

  it("debe rechazar si email del token no coincide con usuario", async () => {
    const mockUser = {
      id: "user-1",
      email: "different@example.com",
      name: "Test User",
      customId: "USST-000001",
      isActive: false,
      role: UserRole.USST,
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue({
      userId: "user-1",
      email: "test@example.com",
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const request = new NextRequest("http://localhost/api/auth/confirm?token=valid-token", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toBe("Token no válido para este usuario");
  });

  it("debe retornar éxito si cuenta ya está confirmada", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      customId: "USST-000001",
      isActive: true,
      emailVerified: new Date(),
      role: UserRole.USST,
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue({
      userId: "user-1",
      email: "test@example.com",
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

    const request = new NextRequest("http://localhost/api/auth/confirm?token=valid-token", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toBe("Cuenta ya confirmada");
    expect(body.data.user.isActive).toBe(true);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("debe manejar errores de base de datos", async () => {
    (verifyConfirmationToken as jest.Mock).mockReturnValue({
      userId: "user-1",
      email: "test@example.com",
    });
    (prisma.user.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/auth/confirm?token=valid-token", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
