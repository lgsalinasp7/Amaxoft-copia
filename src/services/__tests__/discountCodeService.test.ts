/**
 * Tests unitarios para discountCodeService.ts
 * Valida lógica de códigos de descuento
 */

import { discountCodeService } from "../discountCodeService";
import { prisma } from "@/lib/prisma";
import { DiscountType, UserRole, QuotationStatus } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    discountCode: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
      aggregate: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    quotation: {
      findUnique: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe("DiscountCodeService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createDiscountCode", () => {
    it("debe crear código de descuento exitosamente", async () => {
      const mockCreator = {
        id: "user-1",
        role: UserRole.ADM1,
      };

      const mockAuthorizer = {
        id: "user-2",
        role: UserRole.CEO1,
      };

      const mockDiscountCode = {
        id: "code-1",
        code: "DESC10",
        discountType: DiscountType.PERCENTAGE,
        discountValue: 10,
      };

      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.user.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockCreator)
        .mockResolvedValueOnce(mockAuthorizer);
      (prisma.discountCode.create as jest.Mock).mockResolvedValue(mockDiscountCode);

      const result = await discountCodeService.createDiscountCode({
        code: "DESC10",
        discountType: DiscountType.PERCENTAGE,
        discountValue: 10,
        validFrom: new Date(),
        validUntil: new Date(),
        createdBy: "user-1",
        authorizedBy: "user-2",
      });

      expect(result).toEqual(mockDiscountCode);
      expect(prisma.discountCode.create).toHaveBeenCalled();
    });

    it("debe rechazar si código ya existe", async () => {
      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue({
        id: "code-1",
        code: "DESC10",
      });

      await expect(
        discountCodeService.createDiscountCode({
          code: "DESC10",
          discountType: DiscountType.PERCENTAGE,
          discountValue: 10,
          validFrom: new Date(),
          validUntil: new Date(),
          createdBy: "user-1",
          authorizedBy: "user-2",
        })
      ).rejects.toThrow("El código de descuento ya existe");
    });

    it("debe rechazar si creador no tiene permisos", async () => {
      const mockCreator = {
        id: "user-1",
        role: UserRole.USST,
      };

      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockCreator);

      await expect(
        discountCodeService.createDiscountCode({
          code: "DESC10",
          discountType: DiscountType.PERCENTAGE,
          discountValue: 10,
          validFrom: new Date(),
          validUntil: new Date(),
          createdBy: "user-1",
          authorizedBy: "user-2",
        })
      ).rejects.toThrow("No tienes permisos para crear códigos de descuento");
    });
  });

  describe("getDiscountCodeById", () => {
    it("debe obtener código por ID", async () => {
      const mockDiscountCode = {
        id: "code-1",
        code: "DESC10",
      };

      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(mockDiscountCode);

      const result = await discountCodeService.getDiscountCodeById("code-1");

      expect(result).toEqual(mockDiscountCode);
      expect(prisma.discountCode.findUnique).toHaveBeenCalledWith({
        where: { id: "code-1" },
        include: expect.any(Object),
      });
    });

    it("debe retornar null si no existe", async () => {
      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await discountCodeService.getDiscountCodeById("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("getDiscountCodeByCode", () => {
    it("debe obtener código por código", async () => {
      const mockDiscountCode = {
        id: "code-1",
        code: "DESC10",
      };

      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(mockDiscountCode);

      const result = await discountCodeService.getDiscountCodeByCode("DESC10");

      expect(result).toEqual(mockDiscountCode);
      expect(prisma.discountCode.findUnique).toHaveBeenCalledWith({
        where: { code: "DESC10" },
        include: expect.any(Object),
      });
    });
  });

  describe("validateDiscountCode", () => {
    it("debe validar código válido", async () => {
      const mockDiscountCode = {
        id: "code-1",
        code: "DESC10",
        isActive: true,
        validFrom: new Date(Date.now() - 1000 * 60 * 60 * 24),
        validUntil: new Date(Date.now() + 1000 * 60 * 60 * 24),
        discountType: DiscountType.PERCENTAGE,
        discountValue: 10,
        timesUsed: 0,
        usageLimit: null,
      };

      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(mockDiscountCode);

      const result = await discountCodeService.validateDiscountCode("DESC10", 1000);

      expect(result.isValid).toBe(true);
      expect(result.discountAmount).toBe(100);
    });

    it("debe rechazar código no encontrado", async () => {
      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await discountCodeService.validateDiscountCode("INVALID", 1000);

      expect(result.isValid).toBe(false);
      expect(result.error).toBe("Código de descuento no encontrado");
    });

    it("debe rechazar código inactivo", async () => {
      const mockDiscountCode = {
        id: "code-1",
        code: "DESC10",
        isActive: false,
      };

      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(mockDiscountCode);

      const result = await discountCodeService.validateDiscountCode("DESC10", 1000);

      expect(result.isValid).toBe(false);
      expect(result.error).toBe("Código de descuento inactivo");
    });

    it("debe rechazar código expirado", async () => {
      const mockDiscountCode = {
        id: "code-1",
        code: "DESC10",
        isActive: true,
        validFrom: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
        validUntil: new Date(Date.now() - 1000 * 60 * 60 * 24),
        discountType: DiscountType.PERCENTAGE,
        discountValue: 10,
      };

      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(mockDiscountCode);

      const result = await discountCodeService.validateDiscountCode("DESC10", 1000);

      expect(result.isValid).toBe(false);
      expect(result.error).toBe("Código de descuento expirado");
    });

    it("debe calcular descuento porcentual correctamente", async () => {
      const mockDiscountCode = {
        id: "code-1",
        code: "DESC10",
        isActive: true,
        validFrom: new Date(Date.now() - 1000 * 60 * 60 * 24),
        validUntil: new Date(Date.now() + 1000 * 60 * 60 * 24),
        discountType: DiscountType.PERCENTAGE,
        discountValue: 20,
        timesUsed: 0,
        usageLimit: null,
      };

      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(mockDiscountCode);

      const result = await discountCodeService.validateDiscountCode("DESC10", 1000);

      expect(result.isValid).toBe(true);
      expect(result.discountAmount).toBe(200);
    });

    it("debe calcular descuento fijo correctamente", async () => {
      const mockDiscountCode = {
        id: "code-1",
        code: "DESC50",
        isActive: true,
        validFrom: new Date(Date.now() - 1000 * 60 * 60 * 24),
        validUntil: new Date(Date.now() + 1000 * 60 * 60 * 24),
        discountType: DiscountType.FIXED_AMOUNT,
        discountValue: 50,
        timesUsed: 0,
        usageLimit: null,
      };

      (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(mockDiscountCode);

      const result = await discountCodeService.validateDiscountCode("DESC50", 1000);

      expect(result.isValid).toBe(true);
      expect(result.discountAmount).toBe(50);
    });
  });

  describe("getDiscountCodes", () => {
    it("debe obtener códigos con filtros", async () => {
      const mockCodes = [
        {
          id: "code-1",
          code: "DESC10",
        },
      ];

      (prisma.discountCode.findMany as jest.Mock).mockResolvedValue(mockCodes);
      (prisma.discountCode.count as jest.Mock).mockResolvedValue(1);

      const result = await discountCodeService.getDiscountCodes({
        isActive: true,
        page: 1,
        limit: 10,
      });

      expect(result.discountCodes).toEqual(mockCodes);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });
  });

  describe("incrementUsage", () => {
    it("debe incrementar uso del código", async () => {
      (prisma.discountCode.update as jest.Mock).mockResolvedValue({});

      await discountCodeService.incrementUsage("code-1");

      expect(prisma.discountCode.update).toHaveBeenCalledWith({
        where: { id: "code-1" },
        data: {
          timesUsed: {
            increment: 1,
          },
        },
      });
    });
  });
});
