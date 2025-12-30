/**
 * Tests unitarios para quotation-temporary.ts
 * Valida funciones de cotizaciones temporales
 */

import {
  getTemporaryQuotationExpiryDate,
  getRoleFromMembership,
  isTemporaryQuotation,
  TEMPORARY_QUOTATION_VALIDITY_DAYS,
} from "../quotation-temporary";
import { UserRole } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
      findMany: jest.fn(),
      updateMany: jest.fn(),
      deleteMany: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    userIdSequence: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

describe("quotation-temporary", () => {
  describe("getTemporaryQuotationExpiryDate", () => {
    it("debe retornar fecha futura", () => {
      const expiry = getTemporaryQuotationExpiryDate();
      const now = new Date();

      expect(expiry.getTime()).toBeGreaterThan(now.getTime());
    });

    it("debe retornar fecha aproximadamente 30 dias en el futuro", () => {
      const expiry = getTemporaryQuotationExpiryDate();
      const now = new Date();
      const daysDiff = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

      expect(daysDiff).toBeCloseTo(TEMPORARY_QUOTATION_VALIDITY_DAYS, 0);
    });
  });

  describe("getRoleFromMembership", () => {
    it("debe retornar USPL para membresia PLUS", () => {
      expect(getRoleFromMembership("PLUS")).toBe(UserRole.USPL);
      expect(getRoleFromMembership("Membresía PLUS")).toBe(UserRole.USPL);
      expect(getRoleFromMembership("plus")).toBe(UserRole.USPL);
    });

    it("debe retornar USPR para membresia PRO", () => {
      expect(getRoleFromMembership("PRO")).toBe(UserRole.USPR);
      expect(getRoleFromMembership("Membresía PRO")).toBe(UserRole.USPR);
      expect(getRoleFromMembership("pro")).toBe(UserRole.USPR);
    });

    it("debe retornar USST para membresia BASICA", () => {
      expect(getRoleFromMembership("BÁSICA")).toBe(UserRole.USST);
      expect(getRoleFromMembership("BASICA")).toBe(UserRole.USST);
      expect(getRoleFromMembership("Básica")).toBe(UserRole.USST);
    });

    it("debe retornar USST para cualquier otra membresia", () => {
      expect(getRoleFromMembership("OTRA")).toBe(UserRole.USST);
      expect(getRoleFromMembership("Premium")).toBe(UserRole.USST);
    });

    it("debe retornar USSS para null o undefined", () => {
      expect(getRoleFromMembership(null)).toBe(UserRole.USSS);
      expect(getRoleFromMembership(undefined)).toBe(UserRole.USSS);
    });
  });

  describe("isTemporaryQuotation", () => {
    it("debe retornar true para cotizacion temporal", () => {
      const quotation = {
        userId: null,
        temporaryEmail: "test@example.com",
        temporaryPhone: null,
      };

      expect(isTemporaryQuotation(quotation)).toBe(true);
    });

    it("debe retornar true si tiene telefono temporal", () => {
      const quotation = {
        userId: null,
        temporaryEmail: null,
        temporaryPhone: "3001234567",
      };

      expect(isTemporaryQuotation(quotation)).toBe(true);
    });

    it("debe retornar false si tiene userId", () => {
      const quotation = {
        userId: "user-1",
        temporaryEmail: "test@example.com",
        temporaryPhone: null,
      };

      expect(isTemporaryQuotation(quotation)).toBe(false);
    });

    it("debe retornar false si no tiene email ni telefono temporal", () => {
      const quotation = {
        userId: null,
        temporaryEmail: null,
        temporaryPhone: null,
      };

      expect(isTemporaryQuotation(quotation)).toBe(false);
    });
  });
});
