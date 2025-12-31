/**
 * Tests unitarios para /api/auth/logout
 * Valida cierre de sesión de usuarios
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

import { POST } from "../auth/logout/route";
import { NextRequest } from "next/server";
import { withRateLimit } from "@/lib/middleware-modules/rate-limit";
import { removeAuthCookie } from "@/lib/auth-cookies";
import { handleApiError } from "@/lib/error-handler";

jest.mock("@/lib/middleware-modules/rate-limit", () => ({
  withRateLimit: jest.fn(),
  RateLimitMiddleware: {
    CONFIGS: {
      AUTH: {},
    },
  },
}));

jest.mock("@/lib/auth-cookies", () => ({
  removeAuthCookie: jest.fn(),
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

describe("/api/auth/logout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
  });

  it("debe cerrar sesión exitosamente", async () => {
    const request = new NextRequest("http://localhost/api/auth/logout", {
      method: "POST",
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toBe("Sesión cerrada exitosamente");
    expect(removeAuthCookie).toHaveBeenCalled();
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

    const request = new NextRequest("http://localhost/api/auth/logout", {
      method: "POST",
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(body.success).toBe(false);
    expect(body.error).toContain("Rate limit");
    expect(removeAuthCookie).not.toHaveBeenCalled();
  });

  it("debe manejar errores correctamente", async () => {
    (withRateLimit as jest.Mock).mockRejectedValue(new Error("Unexpected error"));

    const request = new NextRequest("http://localhost/api/auth/logout", {
      method: "POST",
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
