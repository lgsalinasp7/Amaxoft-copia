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
    });

    it("debe usar URL de producción si NODE_ENV es production", () => {
      process.env.VERCEL_URL = undefined;
      process.env.NODE_ENV = "production";
      const url = vercelConfig.getBaseUrl();
      expect(url).toBe("https://amaxoft-admin-amaxofts-projects.vercel.app");
    });

    it("debe usar localhost en desarrollo", () => {
      process.env.VERCEL_URL = undefined;
      process.env.NODE_ENV = "development";
      const url = vercelConfig.getBaseUrl();
      expect(url).toBe("http://localhost:3000");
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
