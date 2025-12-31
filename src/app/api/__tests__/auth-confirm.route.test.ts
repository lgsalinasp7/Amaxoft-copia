/**
 * Tests unitarios para /api/auth/confirm
 * Valida confirmación de cuenta por email
 */

jest.mock("next/server", () => ({
  NextRequest: jest.fn((url, init) => ({
    url: typeof url === "string" ? url : url.toString(),
    method: init?.method || "GET",
    headers: {
      get: jest.fn(() => null),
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

    const decodedToken = {
      userId: "user-1",
      email: "test@example.com",
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue(decodedToken);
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
    expect(verifyConfirmationToken).toHaveBeenCalledWith("valid-token");
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: {
        isActive: true,
        emailVerified: expect.any(Date),
      },
    });
    expect(createEmailConfirmedAuditLog).toHaveBeenCalledWith("user-1", expect.any(Object));
  });

  it("debe rechazar si no hay token", async () => {
    const request = new NextRequest("http://localhost/api/auth/confirm", {
      method: "GET",
      headers: {},
    }) as any;

    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toBe("Token de confirmación requerido");
    expect(verifyConfirmationToken).not.toHaveBeenCalled();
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
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it("debe rechazar usuario no encontrado", async () => {
    const decodedToken = {
      userId: "user-1",
      email: "test@example.com",
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue(decodedToken);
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

  it("debe rechazar si email no coincide", async () => {
    const mockUser = {
      id: "user-1",
      email: "different@example.com",
      isActive: false,
    };

    const decodedToken = {
      userId: "user-1",
      email: "test@example.com",
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue(decodedToken);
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
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("debe retornar éxito si cuenta ya está confirmada", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      customId: "USST-000001",
      isActive: true,
      emailVerified: new Date(),
    };

    const decodedToken = {
      userId: "user-1",
      email: "test@example.com",
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue(decodedToken);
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
    const decodedToken = {
      userId: "user-1",
      email: "test@example.com",
    };

    (verifyConfirmationToken as jest.Mock).mockReturnValue(decodedToken);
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
