/**
 * Tests unitarios para vercel-config.ts
 * Valida configuración específica de Vercel
 */

import { vercelConfig } from "../vercel-config";

describe("vercelConfig", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("getBaseUrl", () => {
    it("debe usar VERCEL_URL si está disponible", () => {
      process.env.VERCEL_URL = "myapp.vercel.app";
      const url = vercelConfig.getBaseUrl();
      expect(url).toBe("https://myapp.vercel.app");
      delete process.env.VERCEL_URL;
    });

    it("debe tener método getBaseUrl", () => {
      expect(typeof vercelConfig.getBaseUrl).toBe("function");
    });
  });

  describe("swagger", () => {
    it("debe tener endpoints configurados", () => {
      expect(vercelConfig.swagger.endpoints).toContain("/api/swagger.json");
    });

    it("debe tener configuración de caché", () => {
      expect(vercelConfig.swagger.cache).toHaveProperty("Cache-Control");
    });

    it("debe tener método getCorsHeaders", () => {
      expect(typeof vercelConfig.swagger.getCorsHeaders).toBe("function");
    });

    it("debe retornar headers CORS restrictivos para origin desconocido", () => {
      const headers = vercelConfig.swagger.getCorsHeaders("https://unknown.com");
      expect(headers["Access-Control-Allow-Origin"]).toBe("null");
    });

    it("debe retornar headers CORS permitivos para localhost en desarrollo", () => {
      const originalEnv = process.env.NODE_ENV;
      Object.defineProperty(process.env, "NODE_ENV", { value: "development" });
      const headers = vercelConfig.swagger.getCorsHeaders("http://localhost:3000");
      expect(headers["Access-Control-Allow-Origin"]).toBe("http://localhost:3000");
      Object.defineProperty(process.env, "NODE_ENV", { value: originalEnv });
    });
  });

  describe("environment", () => {
    it("debe tener propiedades de entorno", () => {
      expect(vercelConfig.environment).toHaveProperty("isVercel");
      expect(vercelConfig.environment).toHaveProperty("isProduction");
      expect(vercelConfig.environment).toHaveProperty("vercelUrl");
      expect(vercelConfig.environment).toHaveProperty("vercelRegion");
      expect(vercelConfig.environment).toHaveProperty("vercelDeploymentUrl");
    });
  });
});
