/**
 * Tests unitarios para conversion-tracking.ts
 * Valida tracking de eventos de conversion
 */

import {
  trackConversion,
  trackPaymentInitiated,
  trackPaymentCompleted,
  trackPaymentValidated,
  trackMembershipActivated,
  trackTenantCreated,
  trackDashboardAccessGranted,
  trackQuotationCreated,
  trackQuotationAuthorized,
} from "../conversion-tracking";
import { logger } from "../logger";

jest.mock("../logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

describe("conversion-tracking", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock window para tests
    if (typeof window !== "undefined") {
      (window as any).gtag = jest.fn();
      (window as any).fbq = jest.fn();
    }
  });

  describe("trackConversion", () => {
    it("debe registrar evento con logger", () => {
      const eventData = {
        eventType: "PAYMENT_INITIATED" as const,
        userId: "user-1",
        userEmail: "test@example.com",
        quotationId: "quotation-1",
        amount: 1000000,
      };

      trackConversion(eventData);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "PAYMENT_INITIATED",
          userId: "user-1",
          _eventCategory: "conversion",
          _eventVersion: "1.0",
        }),
        "[CONVERSION] PAYMENT_INITIATED"
      );
    });

    it("debe agregar timestamp si no se proporciona", () => {
      const eventData = {
        eventType: "PAYMENT_COMPLETED" as const,
        userId: "user-1",
      };

      trackConversion(eventData);

      const callArgs = (logger.info as jest.Mock).mock.calls[0][0];
      expect(callArgs.timestamp).toBeInstanceOf(Date);
    });

    it("debe usar timestamp proporcionado", () => {
      const customTimestamp = new Date("2024-01-01");
      const eventData = {
        eventType: "PAYMENT_COMPLETED" as const,
        userId: "user-1",
        timestamp: customTimestamp,
      };

      trackConversion(eventData);

      const callArgs = (logger.info as jest.Mock).mock.calls[0][0];
      expect(callArgs.timestamp).toBe(customTimestamp);
    });
  });

  describe("trackPaymentInitiated", () => {
    it("debe registrar evento de pago iniciado", () => {
      const data = {
        userId: "user-1",
        userEmail: "test@example.com",
        quotationId: "quotation-1",
        quotationNumber: "COT-001",
        amount: 1000000,
        membershipName: "PRO",
      };

      trackPaymentInitiated(data);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "PAYMENT_INITIATED",
          source: "MERCADOPAGO_BRICK",
        }),
        expect.any(String)
      );
    });
  });

  describe("trackPaymentCompleted", () => {
    it("debe registrar evento de pago completado", () => {
      const data = {
        userId: "user-1",
        quotationId: "quotation-1",
        amount: 1000000,
        paymentId: "payment-123",
      };

      trackPaymentCompleted(data);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "PAYMENT_COMPLETED",
          source: "MERCADOPAGO_BRICK",
          metadata: { paymentId: "payment-123" },
        }),
        expect.any(String)
      );
    });
  });

  describe("trackPaymentValidated", () => {
    it("debe registrar evento de pago validado", () => {
      const data = {
        userId: "user-1",
        quotationId: "quotation-1",
        quotationNumber: "COT-001",
        amount: 1000000,
        validatorId: "advisor-1",
        validatorEmail: "advisor@example.com",
        membershipId: "membership-1",
        membershipName: "PRO",
        productSkus: ["SKU-001"],
      };

      trackPaymentValidated(data);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "PAYMENT_VALIDATED",
          source: "ADVISOR_VALIDATION",
          metadata: {
            validatorId: "advisor-1",
            validatorEmail: "advisor@example.com",
          },
        }),
        expect.any(String)
      );
    });
  });

  describe("trackMembershipActivated", () => {
    it("debe registrar evento de membresia activada", () => {
      const data = {
        userId: "user-1",
        membershipId: "membership-1",
        membershipName: "PRO",
        quotationId: "quotation-1",
        amount: 960000,
      };

      trackMembershipActivated(data);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "MEMBERSHIP_ACTIVATED",
        }),
        expect.any(String)
      );
    });
  });

  describe("trackTenantCreated", () => {
    it("debe registrar evento de tenant creado", () => {
      const data = {
        userId: "user-1",
        tenantId: "tenant-1",
        tenantSlug: "test-tenant",
        quotationId: "quotation-1",
        productSku: "SKU-001",
      };

      trackTenantCreated(data);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "TENANT_CREATED",
          productSkus: ["SKU-001"],
        }),
        expect.any(String)
      );
    });

    it("debe manejar productSku opcional", () => {
      const data = {
        userId: "user-1",
        tenantId: "tenant-1",
        tenantSlug: "test-tenant",
        quotationId: "quotation-1",
      };

      trackTenantCreated(data);

      const callArgs = (logger.info as jest.Mock).mock.calls[0][0];
      expect(callArgs.productSkus).toBeUndefined();
    });
  });

  describe("trackDashboardAccessGranted", () => {
    it("debe registrar evento de acceso al dashboard", () => {
      const data = {
        userId: "user-1",
        userEmail: "test@example.com",
        quotationId: "quotation-1",
      };

      trackDashboardAccessGranted(data);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "DASHBOARD_ACCESS_GRANTED",
        }),
        expect.any(String)
      );
    });
  });

  describe("trackQuotationCreated", () => {
    it("debe registrar evento de cotizacion creada", () => {
      const data = {
        userId: "user-1",
        quotationId: "quotation-1",
        quotationNumber: "COT-001",
        amount: 1000000,
        membershipName: "PRO",
        productSkus: ["SKU-001"],
      };

      trackQuotationCreated(data);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "QUOTATION_CREATED",
        }),
        expect.any(String)
      );
    });
  });

  describe("trackQuotationAuthorized", () => {
    it("debe registrar evento de cotizacion autorizada", () => {
      const data = {
        userId: "user-1",
        quotationId: "quotation-1",
        quotationNumber: "COT-001",
        amount: 1000000,
      };

      trackQuotationAuthorized(data);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "QUOTATION_AUTHORIZED",
        }),
        expect.any(String)
      );
    });
  });
});

