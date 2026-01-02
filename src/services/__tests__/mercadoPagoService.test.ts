/**
 * Tests unitarios para mercadoPagoService.ts
 * Valida lógica de integración con Mercado Pago
 */

import { mercadoPagoService } from "../mercadoPagoService";
import { MercadoPagoConfig, Payment, Preference, PreApproval } from "mercadopago";

jest.mock("mercadopago", () => ({
  MercadoPagoConfig: jest.fn(),
  Payment: jest.fn(),
  Preference: jest.fn(),
  PreApproval: jest.fn(),
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

// Mock de fetch global
global.fetch = jest.fn();

describe("MercadoPagoService", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      NODE_ENV: "test",
      MP_TEST_ACCESS_TOKEN: "TEST_TOKEN_123",
      MP_PROD_ACCESS_TOKEN: "PROD_TOKEN_123",
    };

    // Mock de los clientes de Mercado Pago
    const mockPreferenceClient = {
      create: jest.fn(),
    };

    const mockPaymentClient = {
      get: jest.fn(),
    };

    const mockPreApprovalClient = {
      create: jest.fn(),
      get: jest.fn(),
      update: jest.fn(),
    };

    (Preference as jest.Mock).mockImplementation(() => mockPreferenceClient);
    (Payment as jest.Mock).mockImplementation(() => mockPaymentClient);
    (PreApproval as jest.Mock).mockImplementation(() => mockPreApprovalClient);
    (MercadoPagoConfig as jest.Mock).mockImplementation(() => ({}));
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("createPaymentPreference", () => {
    it("debe tener método createPaymentPreference", () => {
      expect(typeof mercadoPagoService.createPaymentPreference).toBe("function");
    });
  });

  describe("getPayment", () => {
    it("debe tener método getPayment", () => {
      expect(typeof mercadoPagoService.getPayment).toBe("function");
    });
  });

  describe("createSubscription", () => {
    it("debe tener método createSubscription", () => {
      expect(typeof mercadoPagoService.createSubscription).toBe("function");
    });
  });

  describe("getSubscription", () => {
    it("debe tener método getSubscription", () => {
      expect(typeof mercadoPagoService.getSubscription).toBe("function");
    });
  });

  describe("cancelSubscription", () => {
    it("debe tener método cancelSubscription", () => {
      expect(typeof mercadoPagoService.cancelSubscription).toBe("function");
    });
  });

  describe("getPaymentMethods", () => {
    it("debe tener método getPaymentMethods", () => {
      expect(typeof mercadoPagoService.getPaymentMethods).toBe("function");
    });
  });

  describe("validateWebhookSignature", () => {
    it("debe validar firma de webhook exitosamente en modo test", () => {
      process.env.NODE_ENV = "test";

      const result = mercadoPagoService.validateWebhookSignature(
        "ts=1234567890,v1=hash123",
        "req-123",
        "data-123"
      );

      expect(result).toBe(true);
    });

    it("debe rechazar si falta signature o requestId", () => {
      const result1 = mercadoPagoService.validateWebhookSignature(null, "req-123", "data-123");
      const result2 = mercadoPagoService.validateWebhookSignature("sig", null, "data-123");

      expect(result1).toBe(false);
      expect(result2).toBe(false);
    });
  });

  describe("getEnvironmentInfo", () => {
    it("debe tener método getEnvironmentInfo", () => {
      expect(typeof mercadoPagoService.getEnvironmentInfo).toBe("function");
    });
  });
});
