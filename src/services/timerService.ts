import { prisma } from "@/lib/prisma";
import { AdvisorQuotationStatus } from "@prisma/client";
import { logger } from "@/lib/logger";

export interface TimerStatus {
  status: "GREEN" | "YELLOW" | "RED" | "EXPIRED";
  timeRemaining: string;
  hoursRemaining: number;
  minutesRemaining: number;
  isExpired: boolean;
  alertLevel: number;
}

export class TimerService {
  /**
   * Calcula el estado del timer de una cotización asignada
   */
  static calculateTimerStatus(assignedAt: Date, timerExpiresAt: Date): TimerStatus {
    const now = new Date();
    const timeRemaining = timerExpiresAt.getTime() - now.getTime();

    if (timeRemaining <= 0) {
      return {
        status: "EXPIRED" as any,
        timeRemaining: "0 horas 0 minutos",
        hoursRemaining: 0,
        minutesRemaining: 0,
        isExpired: true,
        alertLevel: 4,
      };
    }

    const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60));
    const minutesRemaining = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));

    let status: "GREEN" | "YELLOW" | "RED" = "GREEN";
    let alertLevel = 1;

    if (hoursRemaining <= 2) {
      status = "RED";
      alertLevel = 3;
    } else if (hoursRemaining <= 6) {
      status = "YELLOW";
      alertLevel = 2;
    }

    return {
      status,
      timeRemaining: `${hoursRemaining} horas ${minutesRemaining} minutos`,
      hoursRemaining,
      minutesRemaining,
      isExpired: false,
      alertLevel,
    };
  }

  /**
   * Obtiene todas las cotizaciones que necesitan escalamiento
   */
  static async getQuotationsNeedingEscalation(): Promise<any[]> {
    const now = new Date();

    // Cotizaciones expiradas (más de 24 horas asignadas)
    const expiredQuotations = await prisma.advisorQuotation.findMany({
      where: {
        status: AdvisorQuotationStatus.ASSIGNED,
        timerExpiresAt: {
          lt: now,
        },
      },
      include: {
        quotation: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
                customId: true,
              },
            },
          },
        },
        advisor: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
      },
    });

    return expiredQuotations;
  }

  /**
   * Obtiene cotizaciones sin asignar que necesitan alerta
   */
  static async getUnassignedQuotationsNeedingAlert(): Promise<any[]> {
    const now = new Date();
    const sixHoursAgo = new Date(now.getTime() - 6 * 60 * 60 * 1000);
    const eighteenHoursAgo = new Date(now.getTime() - 18 * 60 * 60 * 1000);

    // Cotizaciones sin asignar por más de 6 horas (alerta amarilla)
    const yellowAlertQuotations = await prisma.quotation.findMany({
      where: {
        status: "OPEN",
        createdAt: {
          lt: sixHoursAgo,
          gte: eighteenHoursAgo,
        },
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            customId: true,
          },
        },
      },
    });

    // Cotizaciones sin asignar por más de 18 horas (alerta roja)
    const redAlertQuotations = await prisma.quotation.findMany({
      where: {
        status: "OPEN",
        createdAt: {
          lt: eighteenHoursAgo,
        },
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            customId: true,
          },
        },
      },
    });

    return [
      ...yellowAlertQuotations.map((q) => ({ ...q, alertLevel: "YELLOW" })),
      ...redAlertQuotations.map((q) => ({ ...q, alertLevel: "RED" })),
    ];
  }

  /**
   * Marca una cotización como expirada y notifica a los administradores
   */
  static async markQuotationAsExpired(quotationId: string, reason: string): Promise<void> {
    try {
      // Actualizar estado de la cotización
      await prisma.quotation.update({
        where: { id: quotationId },
        data: {
          status: "EXPIRED" as any,
        },
      });

      // Actualizar estado de la asignación
      await prisma.advisorQuotation.updateMany({
        where: { quotationId },
        data: {
          status: "EXPIRED" as any,
        },
      });

      // Crear historial de estado
      await prisma.quotationStatusHistory.create({
        data: {
          quotationId,
          status: "EXPIRED" as any,
          changedBy: "SYSTEM",
          reason,
          changedAt: new Date(),
        },
      });

      logger.info({ quotationId, reason }, "Timer expirado - Cotización marcada como expirada");
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error), quotationId },
        "Error marcando cotización como expirada"
      );
      throw error;
    }
  }

  /**
   * Extiende el timer de una cotización por 24 horas adicionales
   */
  static async extendTimer(quotationId: string, extendedBy: string, reason: string): Promise<void> {
    try {
      const newExpirationTime = new Date();
      newExpirationTime.setHours(newExpirationTime.getHours() + 24);

      // Actualizar timer de la asignación
      await prisma.advisorQuotation.updateMany({
        where: { quotationId },
        data: {
          timerExpiresAt: newExpirationTime,
        },
      });

      // Crear historial de estado
      await prisma.quotationStatusHistory.create({
        data: {
          quotationId,
          status: AdvisorQuotationStatus.ASSIGNED,
          changedBy: extendedBy,
          reason: `Timer extendido por 24 horas adicionales - ${reason}`,
          changedAt: new Date(),
        },
      });

      logger.info({ quotationId, extendedBy, reason }, "Timer extendido por 24 horas adicionales");
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error), quotationId },
        "Error extendiendo timer"
      );
      throw error;
    }
  }

  /**
   * Procesa todas las cotizaciones que necesitan escalamiento
   */
  static async processEscalations(): Promise<void> {
    try {
      logger.info({}, "Procesando escalamientos de cotizaciones");

      // Obtener cotizaciones expiradas
      const expiredQuotations = await this.getQuotationsNeedingEscalation();

      for (const assignment of expiredQuotations) {
        const quotation = assignment.quotation;
        const advisor = assignment.advisor;

        await this.markQuotationAsExpired(
          quotation.id,
          `Asesor ${advisor.user.name} (${advisor.user.customId}) no aprobó en 24 horas`
        );

        logger.info(
          { consecutiveNumber: quotation.consecutiveNumber },
          "Enviando alerta de escalamiento"
        );
      }

      // Obtener cotizaciones sin asignar que necesitan alerta
      const unassignedQuotations = await this.getUnassignedQuotationsNeedingAlert();

      for (const quotation of unassignedQuotations) {
        logger.info(
          { alertLevel: quotation.alertLevel, consecutiveNumber: quotation.consecutiveNumber },
          "Enviando alerta para cotización sin asignar"
        );
      }

      logger.info(
        { expiredCount: expiredQuotations.length, unassignedCount: unassignedQuotations.length },
        "Escalamientos procesados exitosamente"
      );
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "Error procesando escalamientos"
      );
      throw error;
    }
  }
}
