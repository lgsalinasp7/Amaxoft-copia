/**
 * Tests unitarios para taxObligationService.ts
 * Valida lógica de obligaciones tributarias
 */

import { TaxObligationService } from "../taxObligationService";
import { prisma } from "@/lib/prisma";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    taxObligation: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe("TaxObligationService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getObligations", () => {
    it("debe obtener obligaciones tributarias activas", async () => {
      const mockObligations = [
        {
          id: "obligation-1",
          code: "01",
          name: "IVA",
          nameEs: "IVA",
          description: "Impuesto al Valor Agregado",
          isActive: true,
        },
      ];

      ((prisma as any).taxObligation.findMany as jest.Mock).mockResolvedValue(mockObligations);

      const result = await TaxObligationService.getObligations();

      expect(result).toEqual(mockObligations);
      expect((prisma as any).taxObligation.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: { code: "asc" },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          description: true,
          isActive: true,
        },
      });
    });

    it("debe manejar errores correctamente", async () => {
      ((prisma as any).taxObligation.findMany as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      await expect(TaxObligationService.getObligations()).rejects.toThrow("Database error");
    });
  });

  describe("getObligationById", () => {
    it("debe obtener obligación por ID", async () => {
      const mockObligation = {
        id: "obligation-1",
        code: "01",
        name: "IVA",
        nameEs: "IVA",
        description: "Impuesto al Valor Agregado",
        isActive: true,
      };

      ((prisma as any).taxObligation.findUnique as jest.Mock).mockResolvedValue(mockObligation);

      const result = await TaxObligationService.getObligationById("obligation-1");

      expect(result).toEqual(mockObligation);
      expect((prisma as any).taxObligation.findUnique).toHaveBeenCalledWith({
        where: { id: "obligation-1" },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          description: true,
          isActive: true,
        },
      });
    });

    it("debe retornar null si no existe", async () => {
      ((prisma as any).taxObligation.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await TaxObligationService.getObligationById("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("searchObligations", () => {
    it("debe buscar obligaciones por texto", async () => {
      const mockObligations = [
        {
          id: "obligation-1",
          code: "01",
          name: "IVA",
          nameEs: "IVA",
          description: "Impuesto al Valor Agregado",
          isActive: true,
        },
      ];

      ((prisma as any).taxObligation.findMany as jest.Mock).mockResolvedValue(mockObligations);

      const result = await TaxObligationService.searchObligations("IVA");

      expect(result).toEqual(mockObligations);
      expect((prisma as any).taxObligation.findMany).toHaveBeenCalledWith({
        where: {
          isActive: true,
          OR: [
            { code: { contains: "IVA", mode: "insensitive" } },
            { name: { contains: "IVA", mode: "insensitive" } },
            { nameEs: { contains: "IVA", mode: "insensitive" } },
          ],
        },
        orderBy: { code: "asc" },
        take: 50,
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          description: true,
          isActive: true,
        },
      });
    });
  });
});
