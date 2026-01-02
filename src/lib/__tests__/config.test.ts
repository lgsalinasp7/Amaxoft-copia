/**
 * Tests unitarios para config.ts
 * Valida configuración de feature flags y constantes
 */

import { FEATURE_FLAGS, MERCADOPAGO_CONFIG, APP_CONFIG } from "../config";

describe("Config", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("FEATURE_FLAGS", () => {
    it("debe tener USE_REAL_MERCADOPAGO configurado", () => {
      expect(FEATURE_FLAGS).toHaveProperty("USE_REAL_MERCADOPAGO");
      expect(typeof FEATURE_FLAGS.USE_REAL_MERCADOPAGO).toBe("boolean");
    });

    it("debe tener USE_SUBSCRIPTIONS configurado", () => {
      expect(FEATURE_FLAGS).toHaveProperty("USE_SUBSCRIPTIONS");
      expect(typeof FEATURE_FLAGS.USE_SUBSCRIPTIONS).toBe("boolean");
    });

    it("debe tener VALIDATE_WEBHOOK_SIGNATURE configurado", () => {
      expect(FEATURE_FLAGS).toHaveProperty("VALIDATE_WEBHOOK_SIGNATURE");
      expect(typeof FEATURE_FLAGS.VALIDATE_WEBHOOK_SIGNATURE).toBe("boolean");
    });
  });

  describe("MERCADOPAGO_CONFIG", () => {
    it("debe tener publicKey configurado", () => {
      expect(MERCADOPAGO_CONFIG).toHaveProperty("publicKey");
    });

    it("debe tener webhookSecret configurado", () => {
      expect(MERCADOPAGO_CONFIG).toHaveProperty("webhookSecret");
    });

    it("debe tener isProduction configurado", () => {
      expect(MERCADOPAGO_CONFIG).toHaveProperty("isProduction");
      expect(typeof MERCADOPAGO_CONFIG.isProduction).toBe("boolean");
    });

    it("debe tener supportedPaymentMethods configurado", () => {
      expect(MERCADOPAGO_CONFIG).toHaveProperty("supportedPaymentMethods");
      expect(Array.isArray(MERCADOPAGO_CONFIG.supportedPaymentMethods)).toBe(true);
      expect(MERCADOPAGO_CONFIG.supportedPaymentMethods.length).toBeGreaterThan(0);
    });
  });

  describe("APP_CONFIG", () => {
    it("debe tener publicUrl configurado", () => {
      expect(APP_CONFIG).toHaveProperty("publicUrl");
      expect(typeof APP_CONFIG.publicUrl).toBe("string");
    });

    it("debe tener serverUrl configurado", () => {
      expect(APP_CONFIG).toHaveProperty("serverUrl");
      expect(typeof APP_CONFIG.serverUrl).toBe("string");
    });

    it("debe tener name configurado", () => {
      expect(APP_CONFIG).toHaveProperty("name");
      expect(typeof APP_CONFIG.name).toBe("string");
    });

    it("debe tener supportEmail configurado", () => {
      expect(APP_CONFIG).toHaveProperty("supportEmail");
      expect(typeof APP_CONFIG.supportEmail).toBe("string");
    });
  });
});
