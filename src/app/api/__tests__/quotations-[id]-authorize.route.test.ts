/**
 * Tests unitarios para /api/quotations/[id]/authorize
 * Valida autorización de cotizaciones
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

import { POST } from "../quotations/[id]/authorize/route";
import { NextRequest } from "next/server";
import { handleApiError } from "@/lib/error-handler";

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

describe("/api/quotations/[id]/authorize", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe autorizar cotización exitosamente", async () => {
    const request = new NextRequest("http://localhost/api/quotations/quotation-1/authorize", {
      method: "POST",
      headers: {},
    }) as any;

    const response = await POST(request, {
      params: Promise.resolve({ id: "quotation-1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.message).toBe("Cotización autorizada exitosamente");
  });

  it("debe rechazar parámetros inválidos", async () => {
    const request = new NextRequest("http://localhost/api/quotations//authorize", {
      method: "POST",
      headers: {},
    }) as any;

    const response = await POST(request, {
      params: Promise.resolve({ id: "" }),
    });
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toBe("Parámetros inválidos");
  });

  it("debe manejar errores correctamente", async () => {
    const request = new NextRequest("http://localhost/api/quotations/quotation-1/authorize", {
      method: "POST",
      headers: {},
    }) as any;

    // Simular error en params
    const mockParams = Promise.reject(new Error("Error al obtener parámetros"));
    const response = await POST(request, { params: mockParams });

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
