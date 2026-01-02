/**
 * Tests unitarios para security-headers.ts
 * Valida aplicación de headers de seguridad
 */

import { applySecurityHeaders } from "../security-headers";
import { NextResponse } from "next/server";

jest.mock("next/server", () => ({
  NextResponse: {
    next: jest.fn(),
  },
}));

describe("SecurityHeaders", () => {
  const originalEnv = process.env.NODE_ENV;

  beforeEach(() => {
    jest.clearAllMocks();
    // Restore original NODE_ENV
    Object.defineProperty(process.env, "NODE_ENV", {
      value: originalEnv,
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    // Restore original NODE_ENV
    Object.defineProperty(process.env, "NODE_ENV", {
      value: originalEnv,
      writable: true,
      configurable: true,
    });
  });

  describe("applySecurityHeaders", () => {
    it("debe aplicar headers de seguridad", () => {
      const mockResponse = {
        headers: {
          set: jest.fn(),
        },
      } as unknown as NextResponse;

      const result = applySecurityHeaders(mockResponse);

      expect(mockResponse.headers.set).toHaveBeenCalledWith(
        "Content-Security-Policy",
        expect.stringContaining("default-src 'self'")
      );
      expect(mockResponse.headers.set).toHaveBeenCalledWith("X-Frame-Options", "DENY");
      expect(mockResponse.headers.set).toHaveBeenCalledWith("X-Content-Type-Options", "nosniff");
      expect(mockResponse.headers.set).toHaveBeenCalledWith(
        "Referrer-Policy",
        "strict-origin-when-cross-origin"
      );
      expect(mockResponse.headers.set).toHaveBeenCalledWith(
        "Permissions-Policy",
        "geolocation=(), microphone=(), camera=()"
      );
    });

    it("debe aplicar HSTS solo en producción", () => {
      Object.defineProperty(process.env, "NODE_ENV", {
        value: "production",
        writable: true,
        configurable: true,
      });

      const mockResponse = {
        headers: {
          set: jest.fn(),
        },
      } as unknown as NextResponse;

      applySecurityHeaders(mockResponse);

      expect(mockResponse.headers.set).toHaveBeenCalledWith(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains"
      );
    });

    it("no debe aplicar HSTS en desarrollo", () => {
      Object.defineProperty(process.env, "NODE_ENV", {
        value: "development",
        writable: true,
        configurable: true,
      });

      const mockResponse = {
        headers: {
          set: jest.fn(),
        },
      } as unknown as NextResponse;

      applySecurityHeaders(mockResponse);

      expect(mockResponse.headers.set).not.toHaveBeenCalledWith(
        "Strict-Transport-Security",
        expect.any(String)
      );
    });

    it("debe retornar la respuesta modificada", () => {
      const mockResponse = {
        headers: {
          set: jest.fn(),
        },
      } as unknown as NextResponse;

      const result = applySecurityHeaders(mockResponse);

      expect(result).toBe(mockResponse);
    });
  });
});
