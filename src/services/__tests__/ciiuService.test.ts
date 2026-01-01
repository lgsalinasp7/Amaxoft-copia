/**
 * Tests unitarios para ciiuService.ts
 * Valida lógica de códigos CIIU
 */

import { CiiuService } from "../ciiuService";
import { prisma } from "@/lib/prisma";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    ciiuSection: {
      findMany: jest.fn(),
    },
    ciiuCode: {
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

describe("CiiuService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getSections", () => {
    it("debe obtener secciones CIIU activas", async () => {
      const mockSections = [
        {
          id: "section-1",
          code: "A",
          name: "Agriculture",
          nameEs: "Agricultura",
          isActive: true,
        },
      ];

      ((prisma as any).ciiuSection.findMany as jest.Mock).mockResolvedValue(mockSections);

      const result = await CiiuService.getSections();

      expect(result).toEqual(mockSections);
      expect((prisma as any).ciiuSection.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: { code: "asc" },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          isActive: true,
        },
      });
    });

    it("debe manejar errores correctamente", async () => {
      ((prisma as any).ciiuSection.findMany as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      await expect(CiiuService.getSections()).rejects.toThrow("Database error");
    });
  });

  describe("getCodesBySection", () => {
    it("debe obtener códigos CIIU por sección", async () => {
      const mockCodes = [
        {
          id: "code-1",
          code: "0111",
          name: "Growing of cereals",
          nameEs: "Cultivo de cereales",
          description: "Description",
          sectionId: "section-1",
          isActive: true,
        },
      ];

      ((prisma as any).ciiuCode.findMany as jest.Mock).mockResolvedValue(mockCodes);

      const result = await CiiuService.getCodesBySection("section-1");

      expect(result).toEqual(mockCodes);
      expect((prisma as any).ciiuCode.findMany).toHaveBeenCalledWith({
        where: {
          sectionId: "section-1",
          isActive: true,
        },
        orderBy: { code: "asc" },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          description: true,
          sectionId: true,
          isActive: true,
        },
      });
    });

    it("debe manejar errores correctamente", async () => {
      ((prisma as any).ciiuCode.findMany as jest.Mock).mockRejectedValue(
        new Error("Database error")
      );

      await expect(CiiuService.getCodesBySection("section-1")).rejects.toThrow("Database error");
    });
  });

  describe("getCodeById", () => {
    it("debe obtener código CIIU por ID", async () => {
      const mockCode = {
        id: "code-1",
        code: "0111",
        name: "Growing of cereals",
        nameEs: "Cultivo de cereales",
        description: "Description",
        sectionId: "section-1",
        isActive: true,
      };

      ((prisma as any).ciiuCode.findUnique as jest.Mock).mockResolvedValue(mockCode);

      const result = await CiiuService.getCodeById("code-1");

      expect(result).toEqual(mockCode);
      expect((prisma as any).ciiuCode.findUnique).toHaveBeenCalledWith({
        where: { id: "code-1" },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          description: true,
          sectionId: true,
          isActive: true,
        },
      });
    });

    it("debe retornar null si no existe", async () => {
      ((prisma as any).ciiuCode.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await CiiuService.getCodeById("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("searchCodes", () => {
    it("debe buscar códigos CIIU por texto", async () => {
      const mockCodes = [
        {
          id: "code-1",
          code: "0111",
          name: "Growing of cereals",
          nameEs: "Cultivo de cereales",
          description: "Description",
          sectionId: "section-1",
          isActive: true,
        },
      ];

      ((prisma as any).ciiuCode.findMany as jest.Mock).mockResolvedValue(mockCodes);

      const result = await CiiuService.searchCodes("cereales");

      expect(result).toEqual(mockCodes);
      expect((prisma as any).ciiuCode.findMany).toHaveBeenCalledWith({
        where: {
          isActive: true,
          sectionId: undefined,
          OR: [
            { code: { contains: "cereales", mode: "insensitive" } },
            { name: { contains: "cereales", mode: "insensitive" } },
            { nameEs: { contains: "cereales", mode: "insensitive" } },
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
          sectionId: true,
          isActive: true,
        },
      });
    });
  });

  describe("getAllCodes", () => {
    it("debe obtener todos los códigos CIIU activos", async () => {
      const mockCodes = [
        {
          id: "code-1",
          code: "0111",
          name: "Growing of cereals",
          nameEs: "Cultivo de cereales",
          description: "Description",
          sectionId: "section-1",
          isActive: true,
        },
      ];

      ((prisma as any).ciiuCode.findMany as jest.Mock).mockResolvedValue(mockCodes);

      const result = await CiiuService.getAllCodes();

      expect(result).toEqual(mockCodes);
      expect((prisma as any).ciiuCode.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: { code: "asc" },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          description: true,
          sectionId: true,
          isActive: true,
        },
      });
    });
  });

  describe("searchCodes con sectionId", () => {
    it("debe buscar códigos CIIU con filtro de sección", async () => {
      const mockCodes = [
        {
          id: "code-1",
          code: "0111",
          name: "Growing of cereals",
          nameEs: "Cultivo de cereales",
          description: "Description",
          sectionId: "section-1",
          isActive: true,
        },
      ];

      ((prisma as any).ciiuCode.findMany as jest.Mock).mockResolvedValue(mockCodes);

      const result = await CiiuService.searchCodes("cereales", "section-1");

      expect(result).toEqual(mockCodes);
      expect((prisma as any).ciiuCode.findMany).toHaveBeenCalledWith({
        where: {
          isActive: true,
          sectionId: "section-1",
          OR: [
            { code: { contains: "cereales", mode: "insensitive" } },
            { name: { contains: "cereales", mode: "insensitive" } },
            { nameEs: { contains: "cereales", mode: "insensitive" } },
          ],
        },
        orderBy: { code: "asc" },
        take: 50,
        select: expect.any(Object),
      });
    });
  });
});
