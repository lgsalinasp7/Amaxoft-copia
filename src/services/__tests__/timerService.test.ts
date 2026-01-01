/**
 * Tests unitarios para timerService.ts
 * Valida lógica crítica de timers y escalamiento
 */

import { TimerService } from "../timerService";
import { prisma } from "@/lib/prisma";
import { AdvisorQuotationStatus } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    advisorQuotation: {
      findMany: jest.fn(),
      updateMany: jest.fn(),
    },
    quotation: {
      findMany: jest.fn(),
      update: jest.fn(),
    },
    quotationStatusHistory: {
      create: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

describe("TimerService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("calculateTimerStatus", () => {
    it("debe calcular estado GREEN correctamente", () => {
      const assignedAt = new Date();
      const timerExpiresAt = new Date(assignedAt.getTime() + 10 * 60 * 60 * 1000); // 10 horas

      const result = TimerService.calculateTimerStatus(assignedAt, timerExpiresAt);

      expect(result.status).toBe("GREEN");
      expect(result.isExpired).toBe(false);
      expect(result.alertLevel).toBe(1);
      expect(result.hoursRemaining).toBeGreaterThan(6);
    });

    it("debe calcular estado YELLOW correctamente", () => {
      const assignedAt = new Date();
      const timerExpiresAt = new Date(assignedAt.getTime() + 4 * 60 * 60 * 1000); // 4 horas

      const result = TimerService.calculateTimerStatus(assignedAt, timerExpiresAt);

      expect(result.status).toBe("YELLOW");
      expect(result.isExpired).toBe(false);
      expect(result.alertLevel).toBe(2);
      expect(result.hoursRemaining).toBeLessThanOrEqual(6);
      expect(result.hoursRemaining).toBeGreaterThan(2);
    });

    it("debe calcular estado RED correctamente", () => {
      const assignedAt = new Date();
      const timerExpiresAt = new Date(assignedAt.getTime() + 1 * 60 * 60 * 1000); // 1 hora

      const result = TimerService.calculateTimerStatus(assignedAt, timerExpiresAt);

      expect(result.status).toBe("RED");
      expect(result.isExpired).toBe(false);
      expect(result.alertLevel).toBe(3);
      expect(result.hoursRemaining).toBeLessThanOrEqual(2);
    });

    it("debe calcular estado EXPIRED correctamente", () => {
      const assignedAt = new Date();
      const timerExpiresAt = new Date(assignedAt.getTime() - 1000); // Ya expirado

      const result = TimerService.calculateTimerStatus(assignedAt, timerExpiresAt);

      expect(result.status).toBe("EXPIRED");
      expect(result.isExpired).toBe(true);
      expect(result.alertLevel).toBe(4);
      expect(result.hoursRemaining).toBe(0);
      expect(result.minutesRemaining).toBe(0);
    });

    it("debe calcular tiempo restante correctamente", () => {
      const assignedAt = new Date();
      const timerExpiresAt = new Date(assignedAt.getTime() + 3 * 60 * 60 * 1000 + 30 * 60 * 1000); // 3h 30m

      const result = TimerService.calculateTimerStatus(assignedAt, timerExpiresAt);

      expect(result.hoursRemaining).toBe(3);
      expect(result.minutesRemaining).toBe(30);
      expect(result.timeRemaining).toContain("3 horas");
      expect(result.timeRemaining).toContain("30 minutos");
    });
  });

  describe("getQuotationsNeedingEscalation", () => {
    it("debe obtener cotizaciones expiradas", async () => {
      const mockExpiredQuotations = [
        {
          id: "assign-1",
          quotationId: "quot-1",
          status: AdvisorQuotationStatus.ASSIGNED,
          timerExpiresAt: new Date(Date.now() - 1000),
          quotation: {
            id: "quot-1",
            consecutiveNumber: "COT-000001",
            user: {
              name: "Test User",
              email: "user@test.com",
              customId: "USST-000001",
            },
          },
          advisor: {
            user: {
              name: "Advisor",
              customId: "ASIN-000001",
            },
          },
        },
      ];

      (prisma.advisorQuotation.findMany as jest.Mock).mockResolvedValue(mockExpiredQuotations);

      const result = await TimerService.getQuotationsNeedingEscalation();

      expect(result).toEqual(mockExpiredQuotations);
      expect(prisma.advisorQuotation.findMany).toHaveBeenCalledWith({
        where: {
          status: AdvisorQuotationStatus.ASSIGNED,
          timerExpiresAt: {
            lt: expect.any(Date),
          },
        },
        include: expect.any(Object),
      });
    });
  });

  describe("getUnassignedQuotationsNeedingAlert", () => {
    it("debe obtener cotizaciones sin asignar que necesitan alerta", async () => {
      const mockYellowQuotations = [
        {
          id: "quot-1",
          status: "OPEN",
          createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000),
          user: {
            name: "Test User",
            email: "user@test.com",
            customId: "USST-000001",
          },
        },
      ];

      const mockRedQuotations = [
        {
          id: "quot-2",
          status: "OPEN",
          createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
          user: {
            name: "Test User 2",
            email: "user2@test.com",
            customId: "USST-000002",
          },
        },
      ];

      (prisma.quotation.findMany as jest.Mock)
        .mockResolvedValueOnce(mockYellowQuotations)
        .mockResolvedValueOnce(mockRedQuotations);

      const result = await TimerService.getUnassignedQuotationsNeedingAlert();

      expect(result.length).toBe(2);
      expect(result[0].alertLevel).toBe("YELLOW");
      expect(result[1].alertLevel).toBe("RED");
    });
  });

  describe("markQuotationAsExpired", () => {
    it("debe marcar cotización como expirada", async () => {
      (prisma.quotation.update as jest.Mock).mockResolvedValue({});
      (prisma.advisorQuotation.updateMany as jest.Mock).mockResolvedValue({});
      (prisma.quotationStatusHistory.create as jest.Mock).mockResolvedValue({});

      await TimerService.markQuotationAsExpired("quot-1", "Timer expirado");

      expect(prisma.quotation.update).toHaveBeenCalledWith({
        where: { id: "quot-1" },
        data: {
          status: "EXPIRED",
        },
      });
      expect(prisma.advisorQuotation.updateMany).toHaveBeenCalledWith({
        where: { quotationId: "quot-1" },
        data: {
          status: "EXPIRED",
        },
      });
      expect(prisma.quotationStatusHistory.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          quotationId: "quot-1",
          status: "EXPIRED",
          changedBy: "SYSTEM",
          reason: "Timer expirado",
        }),
      });
    });
  });

  describe("extendTimer", () => {
    it("debe extender timer por 24 horas", async () => {
      const mockNewExpiration = new Date();
      mockNewExpiration.setHours(mockNewExpiration.getHours() + 24);

      (prisma.advisorQuotation.updateMany as jest.Mock).mockResolvedValue({});
      (prisma.quotationStatusHistory.create as jest.Mock).mockResolvedValue({});

      await TimerService.extendTimer("quot-1", "admin-1", "Extensión solicitada");

      expect(prisma.advisorQuotation.updateMany).toHaveBeenCalledWith({
        where: { quotationId: "quot-1" },
        data: {
          timerExpiresAt: expect.any(Date),
        },
      });
      expect(prisma.quotationStatusHistory.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          quotationId: "quot-1",
          status: AdvisorQuotationStatus.ASSIGNED,
          changedBy: "admin-1",
          reason: expect.stringContaining("24 horas adicionales"),
        }),
      });
    });
  });

  describe("processEscalations", () => {
    it("debe procesar escalamientos correctamente", async () => {
      const mockExpiredQuotations = [
        {
          id: "assign-1",
          quotationId: "quot-1",
          quotation: {
            id: "quot-1",
            consecutiveNumber: "COT-000001",
          },
          advisor: {
            user: {
              name: "Advisor",
              customId: "ASIN-000001",
            },
          },
        },
      ];

      const mockUnassignedQuotations = [
        {
          id: "quot-2",
          consecutiveNumber: "COT-000002",
          alertLevel: "YELLOW",
        },
      ];

      (prisma.advisorQuotation.findMany as jest.Mock).mockResolvedValue(mockExpiredQuotations);
      (prisma.quotation.findMany as jest.Mock)
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce(mockUnassignedQuotations);
      (prisma.quotation.update as jest.Mock).mockResolvedValue({});
      (prisma.advisorQuotation.updateMany as jest.Mock).mockResolvedValue({});
      (prisma.quotationStatusHistory.create as jest.Mock).mockResolvedValue({});

      await TimerService.processEscalations();

      expect(prisma.quotation.update).toHaveBeenCalled();
      expect(prisma.advisorQuotation.updateMany).toHaveBeenCalled();
    });
  });
});
