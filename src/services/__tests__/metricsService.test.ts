/**
 * Tests unitarios para metricsService.ts
 * Valida lógica de métricas de asesores
 */

import { MetricsService } from "../metricsService";
import { prisma } from "@/lib/prisma";
import { AdvisorQuotationStatus, QuotationStatus } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    advisor: {
      findUnique: jest.fn(),
    },
    advisorQuotation: {
      findMany: jest.fn(),
    },
    quotationInteraction: {
      findMany: jest.fn(),
    },
    quotationTask: {
      findMany: jest.fn(),
    },
    quotationStatusHistory: {
      findMany: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe("MetricsService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAdvisorMetrics", () => {
    it("debe obtener métricas completas del asesor", async () => {
      const mockAdvisor = {
        id: "advisor-1",
        customId: "ASR001",
        user: {
          id: "user-1",
          name: "Asesor",
          customId: "ASR001",
        },
      };

      const mockAssignments = [
        {
          id: "assign-1",
          advisorId: "advisor-1",
          quotationId: "quot-1",
          status: AdvisorQuotationStatus.ASSIGNED,
          assignedAt: new Date(),
          quotation: {
            id: "quot-1",
            status: QuotationStatus.ASSIGNED,
            createdAt: new Date(),
            authorizedAt: null,
            paidAt: null,
            finalTotal: 100000,
          },
        },
      ];

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);
      (prisma.advisorQuotation.findMany as jest.Mock).mockResolvedValue(mockAssignments);
      (prisma.quotationInteraction.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.quotationTask.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.quotationStatusHistory.findMany as jest.Mock).mockResolvedValue([]);

      const result = await MetricsService.getAdvisorMetrics("advisor-1");

      expect(result).toHaveProperty("advisor");
      expect(result).toHaveProperty("quotations");
      expect(result).toHaveProperty("interactions");
      expect(result).toHaveProperty("tasks");
      expect(result).toHaveProperty("averageTimePerStage");
      expect(result.advisor.id).toBe("advisor-1");
      expect(result.quotations.total).toBe(1);
    });

    it("debe rechazar si asesor no existe", async () => {
      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(MetricsService.getAdvisorMetrics("nonexistent")).rejects.toThrow(
        "Asesor no encontrado"
      );
    });

    it("debe calcular métricas correctamente con datos completos", async () => {
      const mockAdvisor = {
        id: "advisor-1",
        customId: "ASR001",
        user: {
          id: "user-1",
          name: "Asesor",
          customId: "ASR001",
        },
      };

      const mockAssignments = [
        {
          id: "assign-1",
          advisorId: "advisor-1",
          quotationId: "quot-1",
          status: AdvisorQuotationStatus.PAID,
          assignedAt: new Date(),
          quotation: {
            id: "quot-1",
            status: QuotationStatus.PAID,
            createdAt: new Date(),
            authorizedAt: new Date(),
            paidAt: new Date(),
            finalTotal: 200000,
          },
        },
      ];

      const mockInteractions = [
        {
          contactType: "EMAIL",
          createdAt: new Date(),
        },
      ];

      const mockTasks = [
        {
          status: "COMPLETED",
          priority: "HIGH",
          dueDate: new Date(),
          completedAt: new Date(),
        },
      ];

      (prisma.advisor.findUnique as jest.Mock).mockResolvedValue(mockAdvisor);
      (prisma.advisorQuotation.findMany as jest.Mock).mockResolvedValue(mockAssignments);
      (prisma.quotationInteraction.findMany as jest.Mock).mockResolvedValue(mockInteractions);
      (prisma.quotationTask.findMany as jest.Mock).mockResolvedValue(mockTasks);
      (prisma.quotationStatusHistory.findMany as jest.Mock).mockResolvedValue([]);

      const result = await MetricsService.getAdvisorMetrics("advisor-1");

      expect(result.quotations.total).toBe(1);
      expect(result.quotations.conversionRate).toBeGreaterThanOrEqual(0);
      expect(result.interactions.total).toBe(1);
      expect(result.tasks.total).toBe(1);
    });
  });

  describe("getConversionRate", () => {
    it("debe calcular tasa de conversión correctamente", async () => {
      const mockAssignments = [
        {
          id: "assign-1",
          status: AdvisorQuotationStatus.PAID,
        },
        {
          id: "assign-2",
          status: AdvisorQuotationStatus.ASSIGNED,
        },
      ];

      (prisma.advisorQuotation.findMany as jest.Mock).mockResolvedValue(mockAssignments);

      const result = await MetricsService.getConversionRate("advisor-1");

      expect(result).toBe(50);
    });

    it("debe retornar 0 si no hay asignaciones", async () => {
      (prisma.advisorQuotation.findMany as jest.Mock).mockResolvedValue([]);

      const result = await MetricsService.getConversionRate("advisor-1");

      expect(result).toBe(0);
    });
  });

  describe("getQuotationPipeline", () => {
    it("debe obtener pipeline de cotizaciones", async () => {
      const mockAssignments = [
        {
          id: "assign-1",
          status: AdvisorQuotationStatus.ASSIGNED,
        },
        {
          id: "assign-2",
          status: AdvisorQuotationStatus.IN_NEGOTIATION,
        },
        {
          id: "assign-3",
          status: AdvisorQuotationStatus.PAID,
        },
      ];

      (prisma.advisorQuotation.findMany as jest.Mock).mockResolvedValue(mockAssignments);

      const result = await MetricsService.getQuotationPipeline("advisor-1");

      expect(result).toHaveProperty("assigned");
      expect(result).toHaveProperty("inNegotiation");
      expect(result).toHaveProperty("paid");
      expect(result.assigned).toBe(1);
      expect(result.inNegotiation).toBe(1);
      expect(result.paid).toBe(1);
    });
  });
});
