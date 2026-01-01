/**
 * Tests unitarios para pinService.ts
 * Valida lógica crítica de PINs de autorización
 */

import { PinService } from "../pinService";
import { prisma } from "@/lib/prisma";
import { EmailService } from "../emailService";
import { QuotationStatus } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    quotationPin: {
      deleteMany: jest.fn(),
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    quotationStatusHistory: {
      create: jest.fn(),
    },
  },
}));

jest.mock("../emailService", () => ({
  EmailService: {
    sendAuthorizationPin: jest.fn(),
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

describe("PinService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createPin", () => {
    it("debe crear PIN exitosamente", async () => {
      const mockQuotation = {
        id: "quot-1",
        status: QuotationStatus.ASSIGNED,
        consecutiveNumber: "COT-000001",
        clientName: "Test Client",
        clientEmail: "client@test.com",
        finalTotal: 100000,
        createdAt: new Date(),
        user: {
          id: "user-1",
          name: "Test User",
          email: "user@test.com",
          customId: "USST-000001",
        },
      };

      const mockPinRecord = {
        id: "pin-1",
        quotationId: "quot-1",
        pin: "123456",
        expiresAt: new Date(),
        attempts: 0,
        maxAttempts: 3,
        isBlocked: false,
        blockedUntil: null,
        createdAt: new Date(),
      };

      (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
      (prisma.quotationPin.deleteMany as jest.Mock).mockResolvedValue({});
      (prisma.quotationPin.create as jest.Mock).mockResolvedValue(mockPinRecord);
      (EmailService.sendAuthorizationPin as jest.Mock).mockResolvedValue(undefined);

      const result = await PinService.createPin("quot-1", "admin-1");

      expect(result.quotationId).toBe("quot-1");
      expect(result.pin).toBe("123456");
      expect(result.attempts).toBe(0);
      expect(prisma.quotationPin.deleteMany).toHaveBeenCalledWith({
        where: { quotationId: "quot-1" },
      });
      expect(prisma.quotationPin.create).toHaveBeenCalled();
      expect(EmailService.sendAuthorizationPin).toHaveBeenCalled();
    });

    it("debe rechazar si cotización no existe", async () => {
      (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(PinService.createPin("nonexistent", "admin-1")).rejects.toThrow("no encontrada");
    });

    it("debe rechazar si cotización no está en estado válido", async () => {
      const mockQuotation = {
        id: "quot-1",
        status: QuotationStatus.AUTHORIZED,
      };

      (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

      await expect(PinService.createPin("quot-1", "admin-1")).rejects.toThrow("estado válido");
    });

    it("debe continuar aunque el email falle", async () => {
      const mockQuotation = {
        id: "quot-1",
        status: QuotationStatus.ASSIGNED,
        consecutiveNumber: "COT-000001",
        clientName: "Test Client",
        clientEmail: "client@test.com",
        finalTotal: 100000,
        createdAt: new Date(),
        user: {
          id: "user-1",
          name: "Test User",
          email: "user@test.com",
          customId: "USST-000001",
        },
      };

      const mockPinRecord = {
        id: "pin-1",
        quotationId: "quot-1",
        pin: "123456",
        expiresAt: new Date(),
        attempts: 0,
        maxAttempts: 3,
        isBlocked: false,
        blockedUntil: null,
        createdAt: new Date(),
      };

      (prisma.quotation.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockQuotation)
        .mockResolvedValueOnce(mockQuotation);
      (prisma.quotationPin.deleteMany as jest.Mock).mockResolvedValue({});
      (prisma.quotationPin.create as jest.Mock).mockResolvedValue(mockPinRecord);
      (EmailService.sendAuthorizationPin as jest.Mock).mockRejectedValue(new Error("Email failed"));

      const result = await PinService.createPin("quot-1", "admin-1");

      expect(result).toBeDefined();
      expect(prisma.quotationPin.create).toHaveBeenCalled();
    });
  });

  describe("validatePin", () => {
    it("debe validar PIN correcto exitosamente", async () => {
      const mockPinRecord = {
        id: "pin-1",
        quotationId: "quot-1",
        pin: "123456",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        attempts: 0,
        maxAttempts: 3,
        isBlocked: false,
        blockedUntil: null,
      };

      (prisma.quotationPin.findFirst as jest.Mock).mockResolvedValue(mockPinRecord);
      (prisma.quotationPin.delete as jest.Mock).mockResolvedValue({});
      (prisma.quotation.update as jest.Mock).mockResolvedValue({});
      (prisma.quotationStatusHistory.create as jest.Mock).mockResolvedValue({});

      const result = await PinService.validatePin("quot-1", "123456");

      expect(result.isValid).toBe(true);
      expect(result.message).toContain("válido");
      expect(prisma.quotationPin.delete).toHaveBeenCalled();
      expect(prisma.quotation.update).toHaveBeenCalledWith({
        where: { id: "quot-1" },
        data: expect.objectContaining({
          status: QuotationStatus.AUTHORIZED,
        }),
      });
    });

    it("debe rechazar PIN incorrecto", async () => {
      const mockPinRecord = {
        id: "pin-1",
        quotationId: "quot-1",
        pin: "123456",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        attempts: 0,
        maxAttempts: 3,
        isBlocked: false,
        blockedUntil: null,
      };

      (prisma.quotationPin.findFirst as jest.Mock).mockResolvedValue(mockPinRecord);
      (prisma.quotationPin.update as jest.Mock).mockResolvedValue({});

      const result = await PinService.validatePin("quot-1", "000000");

      expect(result.isValid).toBe(false);
      expect(result.attemptsRemaining).toBe(2);
      expect(prisma.quotationPin.update).toHaveBeenCalledWith({
        where: { id: "pin-1" },
        data: expect.objectContaining({
          attempts: 1,
        }),
      });
    });

    it("debe bloquear después de máximo de intentos", async () => {
      const mockPinRecord = {
        id: "pin-1",
        quotationId: "quot-1",
        pin: "123456",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        attempts: 2,
        maxAttempts: 3,
        isBlocked: false,
        blockedUntil: null,
      };

      (prisma.quotationPin.findFirst as jest.Mock).mockResolvedValue(mockPinRecord);
      (prisma.quotationPin.update as jest.Mock).mockResolvedValue({});

      const result = await PinService.validatePin("quot-1", "000000");

      expect(result.isValid).toBe(false);
      expect(result.isBlocked).toBe(true);
      expect(prisma.quotationPin.update).toHaveBeenCalledWith({
        where: { id: "pin-1" },
        data: expect.objectContaining({
          isBlocked: true,
          blockedUntil: expect.any(Date),
        }),
      });
    });

    it("debe rechazar PIN expirado", async () => {
      const mockPinRecord = {
        id: "pin-1",
        quotationId: "quot-1",
        pin: "123456",
        expiresAt: new Date(Date.now() - 1000),
        attempts: 0,
        maxAttempts: 3,
        isBlocked: false,
        blockedUntil: null,
      };

      (prisma.quotationPin.findFirst as jest.Mock).mockResolvedValue(mockPinRecord);

      const result = await PinService.validatePin("quot-1", "123456");

      expect(result.isValid).toBe(false);
      expect(result.isExpired).toBe(true);
    });

    it("debe rechazar si no hay PIN generado", async () => {
      (prisma.quotationPin.findFirst as jest.Mock).mockResolvedValue(null);

      const result = await PinService.validatePin("quot-1", "123456");

      expect(result.isValid).toBe(false);
      expect(result.message).toContain("No hay PIN generado");
    });

    it("debe desbloquear automáticamente si pasó el tiempo de bloqueo", async () => {
      const mockPinRecord = {
        id: "pin-1",
        quotationId: "quot-1",
        pin: "123456",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        attempts: 0,
        maxAttempts: 3,
        isBlocked: true,
        blockedUntil: new Date(Date.now() - 1000),
      };

      (prisma.quotationPin.findFirst as jest.Mock).mockResolvedValue(mockPinRecord);
      (prisma.quotationPin.update as jest.Mock).mockResolvedValue({});

      const result = await PinService.validatePin("quot-1", "123456");

      expect(result.isValid).toBe(true);
      expect(prisma.quotationPin.update).toHaveBeenCalledWith({
        where: { id: "pin-1" },
        data: {
          isBlocked: false,
          blockedUntil: null,
          attempts: 0,
        },
      });
    });
  });

  describe("getPinStatus", () => {
    it("debe obtener estado del PIN", async () => {
      const mockPinRecord = {
        id: "pin-1",
        quotationId: "quot-1",
        pin: "123456",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        attempts: 1,
        maxAttempts: 3,
        isBlocked: false,
        blockedUntil: null,
      };

      (prisma.quotationPin.findFirst as jest.Mock).mockResolvedValue(mockPinRecord);

      const result = await PinService.getPinStatus("quot-1");

      expect(result.hasPin).toBe(true);
      expect(result.isExpired).toBe(false);
      expect(result.isBlocked).toBe(false);
      expect(result.attemptsRemaining).toBe(2);
    });

    it("debe retornar estado vacío si no hay PIN", async () => {
      (prisma.quotationPin.findFirst as jest.Mock).mockResolvedValue(null);

      const result = await PinService.getPinStatus("quot-1");

      expect(result.hasPin).toBe(false);
      expect(result.attemptsRemaining).toBe(0);
    });
  });

  describe("unblockPin", () => {
    it("debe desbloquear PIN exitosamente", async () => {
      const mockPinRecord = {
        id: "pin-1",
        quotationId: "quot-1",
        isBlocked: true,
        blockedUntil: new Date(),
      };

      (prisma.quotationPin.findFirst as jest.Mock).mockResolvedValue(mockPinRecord);
      (prisma.quotationPin.update as jest.Mock).mockResolvedValue({});

      await PinService.unblockPin("quot-1", "admin-1", "Razón de desbloqueo");

      expect(prisma.quotationPin.update).toHaveBeenCalledWith({
        where: { id: "pin-1" },
        data: {
          isBlocked: false,
          blockedUntil: null,
          attempts: 0,
        },
      });
    });

    it("debe rechazar si no hay PIN", async () => {
      (prisma.quotationPin.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(PinService.unblockPin("quot-1", "admin-1", "Razón")).rejects.toThrow(
        "No hay PIN para desbloquear"
      );
    });
  });
});
