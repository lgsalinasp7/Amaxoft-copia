/**
 * Tests unitarios para advisorService.ts
 * Valida lógica crítica de asesores
 */

import { advisorService } from "../advisorService";
import { prisma } from "@/lib/prisma";
import { AdvisorType, UserRole, AdvisorQuotationStatus } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    userIdSequence: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    advisor: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
      aggregate: jest.fn(),
    },
    advisorQuotation: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      count: jest.fn(),
    },
    quotation: {
      findUnique: jest.fn(),
    },
  },
}));

describe("AdvisorService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("generateAdvisorCustomId", () => {
    it("debe generar customId para asesor interno", async () => {
      (prisma.userIdSequence.findUnique as jest.Mock).mockResolvedValue({
        rolePrefix: UserRole.ASIN,
        lastNumber: 5,
      });
      (prisma.userIdSequence.update as jest.Mock).mockResolvedValue({});

      const result = await advisorService.generateAdvisorCustomId(AdvisorType.INTERNAL);

      expect(result).toBe("ASIN-000006");
      expect(prisma.userIdSequence.update).toHaveBeenCalledWith({
        where: { rolePrefix: UserRole.ASIN },
        data: { lastNumber: 6 },
      });
    });

    it("debe generar customId para asesor externo", async () => {
      (prisma.userIdSequence.findUnique as jest.Mock).mockResolvedValue({
        rolePrefix: UserRole.ASEX,
        lastNumber: 10,
      });
      (prisma.userIdSequence.update as jest.Mock).mockResolvedValue({});

      const result = await advisorService.generateAdvisorCustomId(AdvisorType.EXTERNAL);

      expect(result).toBe("ASEX-000011");
      expect(prisma.userIdSequence.update).toHaveBeenCalledWith({
        where: { rolePrefix: UserRole.ASEX },
        data: { lastNumber: 11 },
      });
    });

    it("debe lanzar error si secuencia no existe", async () => {
      (prisma.userIdSequence.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(advisorService.generateAdvisorCustomId(AdvisorType.INTERNAL)).rejects.toThrow(
        "Secuencia no encontrada"
      );
    });
  });

  describe("createAdvisor", () => {
    it("debe crear asesor exitosamente", async () => {
      const mockAdvisor = {
        id: "adv-1",
        userId: "user-1",
        customId: "ASIN-000001",
        advisorType: AdvisorType.INTERNAL,
        isActive: true,
        user: {
          id: "user-1",
          name: "Test Advisor",
          customId: "USST-000001",
          email: "advisor@test.com",
        },
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.userIdSequence.findUnique as jest.Mock).mockResolvedValue({
        rolePrefix: UserRole.ASIN,
        lastNumber: 0,
      });
      (prisma.userIdSequence.update as jest.Mock).mockResolvedValue({});
      (prisma.advisor.create as jest.Mock).mockResolvedValue(mockAdvisor);

      const result = await advisorService.createAdvisor({
        userId: "user-1",
        advisorType: AdvisorType.INTERNAL,
        specialization: ["Ventas"],
        territory: ["Bogotá"],
        hireDate: new Date(),
      });

      expect(result).toEqual(mockAdvisor);
      expect(prisma.advisor.create).toHaveBeenCalled();
    });

    it("debe rechazar si usuario ya es asesor", async () => {
      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue({
        id: "adv-1",
        userId: "user-1",
      });

      await expect(
        advisorService.createAdvisor({
          userId: "user-1",
          advisorType: AdvisorType.INTERNAL,
          specialization: ["Ventas"],
          territory: ["Bogotá"],
          hireDate: new Date(),
        })
      ).rejects.toThrow("ya es un asesor");
    });
  });

  describe("getAdvisorById", () => {
    it("debe obtener asesor por ID", async () => {
      const mockAdvisor = {
        id: "adv-1",
        userId: "user-1",
        user: {
          id: "user-1",
          name: "Test Advisor",
        },
        quotations: [],
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);

      const result = await advisorService.getAdvisorById("adv-1");

      expect(result).toEqual(mockAdvisor);
      expect(prisma.advisor.findUnique).toHaveBeenCalledWith({
        where: { id: "adv-1" },
        include: expect.any(Object),
      });
    });

    it("debe retornar null si no existe", async () => {
      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await advisorService.getAdvisorById("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("getAdvisorByCustomId", () => {
    it("debe obtener asesor por customId", async () => {
      const mockAdvisor = {
        id: "adv-1",
        customId: "ASIN-000001",
        user: {
          id: "user-1",
          name: "Test Advisor",
        },
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);

      const result = await advisorService.getAdvisorByCustomId("ASIN-000001");

      expect(result).toEqual(mockAdvisor);
      expect(prisma.advisor.findUnique).toHaveBeenCalledWith({
        where: { customId: "ASIN-000001" },
        include: expect.any(Object),
      });
    });
  });

  describe("getAdvisors", () => {
    it("debe listar asesores con paginación", async () => {
      const mockAdvisors = [
        {
          id: "adv-1",
          customId: "ASIN-000001",
          user: { name: "Advisor 1" },
        },
      ];

      (prisma.advisor.findMany as jest.Mock).mockResolvedValue(mockAdvisors);
      (prisma.advisor.count as jest.Mock).mockResolvedValue(1);

      const result = await advisorService.getAdvisors({ page: 1, limit: 10 });

      expect(result.advisors).toEqual(mockAdvisors);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it("debe aplicar filtros correctamente", async () => {
      const mockAdvisors: any[] = [];
      (prisma.advisor.findMany as jest.Mock).mockResolvedValue(mockAdvisors);
      (prisma.advisor.count as jest.Mock).mockResolvedValue(0);

      await advisorService.getAdvisors({
        advisorType: AdvisorType.INTERNAL,
        region: "Bogotá",
        isActive: true,
        search: "test",
      });

      expect(prisma.advisor.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            advisorType: AdvisorType.INTERNAL,
            isActive: true,
            OR: expect.any(Array),
          }),
        })
      );
    });
  });

  describe("updateAdvisor", () => {
    it("debe actualizar asesor exitosamente", async () => {
      const mockAdvisor = {
        id: "adv-1",
        specialization: ["Ventas"],
      };

      const mockUpdatedAdvisor = {
        ...mockAdvisor,
        specialization: ["Ventas", "Marketing"],
        region: "Bogotá",
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);
      (prisma.advisor.update as jest.Mock).mockResolvedValue(mockUpdatedAdvisor);

      const result = await advisorService.updateAdvisor("adv-1", {
        specialization: ["Ventas", "Marketing"],
        region: "Bogotá",
      });

      expect(result).toEqual(mockUpdatedAdvisor);
      expect(prisma.advisor.update).toHaveBeenCalled();
    });

    it("debe rechazar si asesor no existe", async () => {
      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        advisorService.updateAdvisor("nonexistent", {
          specialization: ["Ventas"],
        })
      ).rejects.toThrow("no encontrado");
    });
  });

  describe("deactivateAdvisor", () => {
    it("debe desactivar asesor exitosamente", async () => {
      const mockAdvisor = {
        id: "adv-1",
        isActive: true,
      };

      const mockDeactivatedAdvisor = {
        ...mockAdvisor,
        isActive: false,
        terminationDate: new Date(),
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);
      (prisma.advisor.update as jest.Mock).mockResolvedValue(mockDeactivatedAdvisor);

      const result = await advisorService.deactivateAdvisor("adv-1");

      expect(result.isActive).toBe(false);
      expect(prisma.advisor.update).toHaveBeenCalledWith({
        where: { id: "adv-1" },
        data: {
          isActive: false,
          terminationDate: expect.any(Date),
        },
        include: expect.any(Object),
      });
    });

    it("debe rechazar si asesor no existe", async () => {
      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(advisorService.deactivateAdvisor("nonexistent")).rejects.toThrow(
        "no encontrado"
      );
    });
  });

  describe("assignQuotation", () => {
    it("debe asignar cotización exitosamente", async () => {
      const mockAdvisor = {
        id: "adv-1",
        isActive: true,
      };

      const mockQuotation = {
        id: "quot-1",
        status: "OPEN",
      };

      const mockAssignment = {
        id: "assign-1",
        advisorId: "adv-1",
        quotationId: "quot-1",
        status: AdvisorQuotationStatus.ASSIGNED,
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);
      (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
      (prisma.advisorQuotation.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.advisorQuotation.create as jest.Mock).mockResolvedValue(mockAssignment);

      const result = await advisorService.assignQuotation("adv-1", "quot-1", "admin-1");

      expect(result).toEqual(mockAssignment);
      expect(prisma.advisorQuotation.create).toHaveBeenCalled();
    });

    it("debe rechazar si asesor no existe o está inactivo", async () => {
      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        advisorService.assignQuotation("nonexistent", "quot-1", "admin-1")
      ).rejects.toThrow("no encontrado o inactivo");
    });

    it("debe rechazar si cotización no existe", async () => {
      const mockAdvisor = {
        id: "adv-1",
        isActive: true,
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);
      (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        advisorService.assignQuotation("adv-1", "nonexistent", "admin-1")
      ).rejects.toThrow("no encontrada");
    });

    it("debe rechazar si ya está asignada", async () => {
      const mockAdvisor = {
        id: "adv-1",
        isActive: true,
      };

      const mockQuotation = {
        id: "quot-1",
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);
      (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);
      (prisma.advisorQuotation.findUnique as jest.Mock).mockResolvedValue({
        id: "assign-1",
      });

      await expect(advisorService.assignQuotation("adv-1", "quot-1", "admin-1")).rejects.toThrow(
        "ya está asignada"
      );
    });
  });

  describe("getAdvisorQuotations", () => {
    it("debe obtener cotizaciones del asesor", async () => {
      const mockQuotations = [
        {
          id: "assign-1",
          quotationId: "quot-1",
          quotation: {
            id: "quot-1",
            consecutiveNumber: "COT-000001",
          },
        },
      ];

      (prisma.advisorQuotation.findMany as jest.Mock).mockResolvedValue(mockQuotations);

      const result = await advisorService.getAdvisorQuotations("adv-1");

      expect(result).toEqual(mockQuotations);
      expect(prisma.advisorQuotation.findMany).toHaveBeenCalledWith({
        where: { advisorId: "adv-1" },
        include: expect.any(Object),
        orderBy: { assignedAt: "desc" },
      });
    });
  });

  describe("getAdvisorPerformance", () => {
    it("debe calcular métricas de rendimiento", async () => {
      const mockAdvisor = {
        id: "adv-1",
        performanceScore: 85,
        quotations: [
          {
            status: AdvisorQuotationStatus.ASSIGNED,
            quotation: { finalTotal: 100000 },
          },
          {
            status: AdvisorQuotationStatus.CLOSED,
            quotation: { finalTotal: 200000 },
          },
        ],
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);

      const result = await advisorService.getAdvisorPerformance("adv-1");

      expect(result.totalQuotations).toBe(2);
      expect(result.assignedQuotations).toBe(1);
      expect(result.completedQuotations).toBe(1);
      expect(result.totalQuotationValue).toBe(300000);
      expect(result.averageQuotationValue).toBe(150000);
      expect(result.performanceScore).toBe(85);
    });

    it("debe rechazar si asesor no existe", async () => {
      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(advisorService.getAdvisorPerformance("nonexistent")).rejects.toThrow(
        "no encontrado"
      );
    });
  });

  describe("deleteAdvisor", () => {
    it("debe eliminar asesor exitosamente", async () => {
      const mockAdvisor = {
        id: "adv-1",
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);
      (prisma.advisorQuotation.count as jest.Mock).mockResolvedValue(0);
      (prisma.advisor.delete as jest.Mock).mockResolvedValue({});

      await advisorService.deleteAdvisor("adv-1");

      expect(prisma.advisor.delete).toHaveBeenCalledWith({
        where: { id: "adv-1" },
      });
    });

    it("debe rechazar si asesor no existe", async () => {
      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(advisorService.deleteAdvisor("nonexistent")).rejects.toThrow("no encontrado");
    });

    it("debe rechazar si tiene cotizaciones asignadas", async () => {
      const mockAdvisor = {
        id: "adv-1",
      };

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);
      (prisma.advisorQuotation.count as jest.Mock).mockResolvedValue(5);

      await expect(advisorService.deleteAdvisor("adv-1")).rejects.toThrow("cotizaciones asignadas");
    });
  });
});
