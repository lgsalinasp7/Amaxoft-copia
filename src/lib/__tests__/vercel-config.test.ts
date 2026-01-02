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

    it("debe tener headers CORS", () => {
      expect(vercelConfig.swagger.cors).toHaveProperty("Access-Control-Allow-Origin");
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
