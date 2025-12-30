/**
 * Tests unitarios para auth-cookies.ts
 * Valida funciones de manejo de cookies de autenticacion
 */

import {
  createAuthCookie,
  clearAuthCookie,
  setAuthCookie,
  removeAuthCookie,
  getCookieExpirationDate,
} from "../auth-cookies";
import { NextResponse } from "next/server";

jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((data, init) => ({
      status: init?.status || 200,
      headers: new Headers(),
      json: async () => data,
    })),
  },
}));

describe("auth-cookies", () => {
  const originalEnv = process.env.NODE_ENV;

  beforeEach(() => {
    // Resetear NODE_ENV antes de cada test
    if (originalEnv) {
      Object.defineProperty(process.env, "NODE_ENV", {
        value: originalEnv,
        writable: true,
        configurable: true,
      });
    }
  });

  afterAll(() => {
    // Restaurar el valor original
    if (originalEnv) {
      Object.defineProperty(process.env, "NODE_ENV", {
        value: originalEnv,
        writable: true,
        configurable: true,
      });
    }
  });

  describe("createAuthCookie", () => {
    it("debe crear cookie con token", () => {
      const token = "test-token-123";
      const cookie = createAuthCookie(token);

      expect(cookie).toContain("accessToken=test-token-123");
      expect(cookie).toContain("HttpOnly");
      expect(cookie).toContain("SameSite=Strict");
      expect(cookie).toContain("Path=/");
    });

    it("debe incluir Secure en produccion", () => {
      // Mockear process.env.NODE_ENV directamente
      const originalEnv = process.env.NODE_ENV;
      delete (process.env as any).NODE_ENV;
      process.env.NODE_ENV = "production";
      
      const cookie = createAuthCookie("token");

      expect(cookie).toContain("Secure");
      
      // Restaurar
      if (originalEnv) {
        process.env.NODE_ENV = originalEnv;
      } else {
        delete (process.env as any).NODE_ENV;
      }
    });

    it("no debe incluir Secure en desarrollo", () => {
      Object.defineProperty(process.env, "NODE_ENV", {
        value: "development",
        writable: true,
        configurable: true,
      });
      const cookie = createAuthCookie("token");

      expect(cookie).not.toContain("Secure");
    });

    it("debe incluir Max-Age", () => {
      const cookie = createAuthCookie("token");
      expect(cookie).toContain("Max-Age=");
    });
  });

  describe("clearAuthCookie", () => {
    it("debe crear cookie de limpieza", () => {
      const cookie = clearAuthCookie();

      expect(cookie).toContain("accessToken=");
      expect(cookie).toContain("Max-Age=0");
      expect(cookie).toContain("HttpOnly");
    });
  });

  describe("setAuthCookie", () => {
    it("debe establecer cookie en respuesta", () => {
      const response = NextResponse.json({ success: true });
      setAuthCookie(response, "test-token");

      const setCookieHeader = response.headers.get("Set-Cookie");
      expect(setCookieHeader).toBeTruthy();
      expect(setCookieHeader).toContain("accessToken=test-token");
    });
  });

  describe("removeAuthCookie", () => {
    it("debe limpiar cookie en respuesta", () => {
      const response = NextResponse.json({ success: true });
      removeAuthCookie(response);

      const setCookieHeader = response.headers.get("Set-Cookie");
      expect(setCookieHeader).toBeTruthy();
      expect(setCookieHeader).toContain("Max-Age=0");
    });
  });

  describe("getCookieExpirationDate", () => {
    it("debe retornar fecha futura", () => {
      const expiration = getCookieExpirationDate();
      const now = new Date();

      expect(expiration.getTime()).toBeGreaterThan(now.getTime());
    });

    it("debe retornar fecha aproximadamente 30 dias en el futuro", () => {
      const expiration = getCookieExpirationDate();
      const now = new Date();
      const daysDiff = (expiration.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

      expect(daysDiff).toBeCloseTo(30, 0);
    });
  });
});
