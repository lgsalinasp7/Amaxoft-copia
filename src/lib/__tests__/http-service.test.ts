/**
 * Tests unitarios para http.ts - HttpService
 * Valida manejo de requests, errores, autenticacion
 */

// Mock fetch global
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Mock logger
jest.mock("../logger", () => ({
  logger: {
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  },
}));

import { httpService } from "../http";

describe("HttpService", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    localStorage.clear();
  });

  describe("request (metodo base)", () => {
    describe("Requests exitosos", () => {
      it("debe hacer GET request correctamente", async () => {
        const mockResponse = { success: true, data: { id: 1, name: "Test" } };
        mockFetch.mockResolvedValue({
          ok: true,
          status: 200,
          json: () => Promise.resolve(mockResponse),
        });

        const result = await httpService.get("/api/test");

        expect(mockFetch).toHaveBeenCalledWith(
          "/api/test",
          expect.objectContaining({
            method: "GET",
            credentials: "include",
          })
        );
        expect(result).toEqual(mockResponse);
      });

      it("debe hacer POST request con body", async () => {
        const mockResponse = { success: true, data: { created: true } };
        mockFetch.mockResolvedValue({
          ok: true,
          status: 201,
          json: () => Promise.resolve(mockResponse),
        });

        const postData = { name: "Test", email: "test@example.com" };
        const result = await httpService.post("/api/users", postData);

        expect(mockFetch).toHaveBeenCalledWith(
          "/api/users",
          expect.objectContaining({
            method: "POST",
            body: JSON.stringify(postData),
            credentials: "include",
          })
        );
        expect(result).toEqual(mockResponse);
      });

      it("debe hacer PUT request", async () => {
        const mockResponse = { success: true, data: { updated: true } };
        mockFetch.mockResolvedValue({
          ok: true,
          status: 200,
          json: () => Promise.resolve(mockResponse),
        });

        const putData = { name: "Updated" };
        const result = await httpService.put("/api/users/1", putData);

        expect(mockFetch).toHaveBeenCalledWith(
          "/api/users/1",
          expect.objectContaining({
            method: "PUT",
            body: JSON.stringify(putData),
          })
        );
        expect(result).toEqual(mockResponse);
      });

      it("debe hacer DELETE request", async () => {
        const mockResponse = { success: true };
        mockFetch.mockResolvedValue({
          ok: true,
          status: 200,
          json: () => Promise.resolve(mockResponse),
        });

        const result = await httpService.delete("/api/users/1");

        expect(mockFetch).toHaveBeenCalledWith(
          "/api/users/1",
          expect.objectContaining({
            method: "DELETE",
          })
        );
        expect(result).toEqual(mockResponse);
      });
    });

    describe("Headers", () => {
      it("debe incluir Content-Type application/json", async () => {
        mockFetch.mockResolvedValue({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ success: true }),
        });

        await httpService.get("/api/test");

        const calledHeaders = mockFetch.mock.calls[0][1].headers;
        expect(calledHeaders["Content-Type"]).toBe("application/json");
      });

      it("debe incluir credentials: include para cookies HttpOnly", async () => {
        mockFetch.mockResolvedValue({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ success: true }),
        });

        await httpService.get("/api/test");

        expect(mockFetch.mock.calls[0][1].credentials).toBe("include");
      });
    });

    describe("Manejo de errores HTTP", () => {
      it("debe manejar error 401 Unauthorized", async () => {
        mockFetch.mockResolvedValue({
          ok: false,
          status: 401,
          clone: () => ({
            text: () => Promise.resolve(JSON.stringify({ error: "Token expirado" })),
          }),
          json: () => Promise.resolve({ error: "Token expirado" }),
        });

        await expect(httpService.get("/api/protected")).rejects.toEqual(
          expect.objectContaining({
            success: false,
            statusCode: 401,
            errorCode: "UNAUTHORIZED",
          })
        );
      });

      it("debe limpiar localStorage en error 401", async () => {
        localStorage.setItem("accessToken", "old-token");
        localStorage.setItem("user", "old-user");

        mockFetch.mockResolvedValue({
          ok: false,
          status: 401,
          clone: () => ({
            text: () => Promise.resolve(JSON.stringify({ error: "No auth" })),
          }),
          json: () => Promise.resolve({ error: "No auth" }),
        });

        await expect(httpService.get("/api/protected")).rejects.toBeDefined();

        expect(localStorage.getItem("accessToken")).toBeNull();
        expect(localStorage.getItem("user")).toBeNull();
      });

      it("debe manejar error 400 con formato estandarizado", async () => {
        const errorResponse = {
          success: false,
          error: "Datos invalidos",
          errorCode: "VALIDATION_ERROR",
          statusCode: 400,
          details: { field: "email", message: "Email invalido" },
        };

        mockFetch.mockResolvedValue({
          ok: false,
          status: 400,
          json: () => Promise.resolve(errorResponse),
        });

        await expect(httpService.post("/api/users", {})).rejects.toEqual(
          expect.objectContaining({
            success: false,
            error: "Datos invalidos",
            errorCode: "VALIDATION_ERROR",
            statusCode: 400,
          })
        );
      });

      it("debe manejar error 404 Not Found", async () => {
        mockFetch.mockResolvedValue({
          ok: false,
          status: 404,
          json: () =>
            Promise.resolve({
              success: false,
              error: "Recurso no encontrado",
              errorCode: "NOT_FOUND",
              statusCode: 404,
            }),
        });

        await expect(httpService.get("/api/users/999")).rejects.toEqual(
          expect.objectContaining({
            statusCode: 404,
            errorCode: "NOT_FOUND",
          })
        );
      });

      it("debe manejar error 500 Internal Server Error", async () => {
        mockFetch.mockResolvedValue({
          ok: false,
          status: 500,
          json: () =>
            Promise.resolve({
              success: false,
              error: "Error interno",
              errorCode: "INTERNAL_ERROR",
              statusCode: 500,
            }),
        });

        await expect(httpService.get("/api/test")).rejects.toEqual(
          expect.objectContaining({
            statusCode: 500,
            errorCode: "INTERNAL_ERROR",
          })
        );
      });

      it("debe manejar error sin formato estandarizado", async () => {
        mockFetch.mockResolvedValue({
          ok: false,
          status: 500,
          json: () => Promise.resolve({ error: "Something went wrong" }),
        });

        await expect(httpService.get("/api/test")).rejects.toEqual(
          expect.objectContaining({
            success: false,
            error: "Something went wrong",
            statusCode: 500,
          })
        );
      });
    });

    describe("Manejo de errores de red", () => {
      it("debe manejar error de red y devolver error formateado", async () => {
        const networkError = new TypeError("fetch failed");
        mockFetch.mockRejectedValue(networkError);

        await expect(httpService.get("/api/test")).rejects.toEqual(
          expect.objectContaining({
            success: false,
            // El error puede ser INTERNAL_ERROR o EXTERNAL_SERVICE_ERROR dependiendo del formato del TypeError
            statusCode: expect.any(Number),
          })
        );
      });

      it("debe manejar error de parseo JSON", async () => {
        mockFetch.mockResolvedValue({
          ok: true,
          status: 200,
          json: () => Promise.reject(new SyntaxError("Unexpected token")),
        });

        await expect(httpService.get("/api/test")).rejects.toEqual(
          expect.objectContaining({
            success: false,
            errorCode: "INTERNAL_ERROR",
            statusCode: 500,
          })
        );
      });
    });

    describe("Preserva informacion adicional de errores", () => {
      it("debe preservar hasPassword en error EMAIL_EXISTS", async () => {
        const errorResponse = {
          success: false,
          error: "El email ya existe",
          errorCode: "EMAIL_EXISTS",
          statusCode: 409,
          hasPassword: true,
          options: ["login", "recover"],
          existingUser: { email: "test@example.com" },
        };

        mockFetch.mockResolvedValue({
          ok: false,
          status: 409,
          json: () => Promise.resolve(errorResponse),
        });

        await expect(httpService.post("/api/auth/register", {})).rejects.toEqual(
          expect.objectContaining({
            hasPassword: true,
            options: ["login", "recover"],
            existingUser: { email: "test@example.com" },
          })
        );
      });
    });

    describe("POST sin body", () => {
      it("debe permitir POST sin body", async () => {
        mockFetch.mockResolvedValue({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ success: true }),
        });

        await httpService.post("/api/auth/logout");

        expect(mockFetch).toHaveBeenCalledWith(
          "/api/auth/logout",
          expect.objectContaining({
            method: "POST",
            body: undefined,
          })
        );
      });
    });

    describe("requireAuth option", () => {
      it("debe aceptar requireAuth en options", async () => {
        mockFetch.mockResolvedValue({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ success: true }),
        });

        await httpService.get("/api/public", { requireAuth: false });

        // Deberia hacer el request normalmente
        expect(mockFetch).toHaveBeenCalled();
      });
    });
  });
});

