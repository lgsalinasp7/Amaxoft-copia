/**
 * Tests unitarios para quotation.repository.ts
 * Valida queries especificas de cotizaciones
 */

import { QuotationRepository } from "../quotation.repository";
import { PrismaClient, QuotationStatus } from "@prisma/client";

const mockPrisma = {
  quotation: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
  },
} as unknown as PrismaClient;

describe("QuotationRepository", () => {
  let repository: QuotationRepository;

  beforeEach(() => {
    repository = new QuotationRepository(mockPrisma);
    jest.clearAllMocks();
  });

  describe("findByConsecutiveNumber", () => {
    it("debe buscar cotizacion por numero consecutivo", async () => {
      const mockQuotation = {
        id: "quotation-1",
        consecutiveNumber: "COT-001",
      };
      (mockPrisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

      const result = await repository.findByConsecutiveNumber("COT-001");

      expect(mockPrisma.quotation.findUnique).toHaveBeenCalledWith({
        where: { consecutiveNumber: "COT-001" },
      });
      expect(result).toEqual(mockQuotation);
    });
  });

  describe("findByIdWithDetails", () => {
    it("debe buscar cotizacion con todos los detalles", async () => {
      const mockQuotation = {
        id: "quotation-1",
        user: { id: "user-1" },
        membership: { id: "membership-1" },
        items: [],
      };
      (mockPrisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

      const result = await repository.findByIdWithDetails("quotation-1");

      expect(mockPrisma.quotation.findUnique).toHaveBeenCalledWith({
        where: { id: "quotation-1" },
        include: {
          user: true,
          membership: true,
          contractPlan: true,
          assignedTo: true,
          items: {
            include: {
              product: true,
            },
          },
          serviceItems: {
            include: {
              service: true,
            },
          },
        },
      });
      expect(result).toEqual(mockQuotation);
    });
  });

  describe("findByClientEmail", () => {
    it("debe buscar cotizaciones por email de cliente en minusculas", async () => {
      const mockQuotations = [
        { id: "quotation-1", clientEmail: "client@example.com" },
        { id: "quotation-2", clientEmail: "client@example.com" },
      ];
      (mockPrisma.quotation.findMany as jest.Mock).mockResolvedValue(mockQuotations);

      const result = await repository.findByClientEmail("CLIENT@EXAMPLE.COM");

      expect(mockPrisma.quotation.findMany).toHaveBeenCalledWith({
        where: { clientEmail: "client@example.com" },
        orderBy: { createdAt: "desc" },
      });
      expect(result).toEqual(mockQuotations);
    });
  });

  describe("Herencia de BaseRepository", () => {
    it("debe tener acceso a metodos de BaseRepository", async () => {
      const mockQuotation = { id: "quotation-1", clientEmail: "test@example.com" };
      (mockPrisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

      const result = await repository.findById("quotation-1");

      expect(result).toEqual(mockQuotation);
    });
  });
});

