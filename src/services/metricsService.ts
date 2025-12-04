import { prisma } from "@/lib/prisma";
import { AdvisorQuotationStatus, QuotationStatus } from "@prisma/client";
import { logger } from "@/lib/logger";

export interface AdvisorMetrics {
  advisor: {
    id: string;
    customId: string;
    name: string | null;
  };
  quotations: {
    total: number;
    byStatus: Record<AdvisorQuotationStatus, number>;
    conversionRate: number;
    pipeline: {
      assigned: number;
      inNegotiation: number;
      pendingAuthorization: number;
      authorized: number;
      paid: number;
      closed: number;
      dismissed: number;
    };
    totalRevenue: number;
  };
  interactions: {
    total: number;
    last30Days: number;
    byType: Record<string, number>;
  };
  tasks: {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    byStatus: Record<string, number>;
  };
  averageTimePerStage: {
    assignedToNegotiation: number;
    negotiationToPendingAuth: number;
    pendingAuthToAuthorized: number;
    authorizedToPaid: number;
  };
}

export class MetricsService {
  /**
   * Obtener métricas completas del asesor
   */
  static async getAdvisorMetrics(advisorId: string): Promise<AdvisorMetrics> {
    try {
      // Obtener información del asesor
      const advisor = await prisma.advisor.findUnique({
        where: { id: advisorId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              customId: true,
            },
          },
        },
      });

      if (!advisor) {
        throw new Error("Asesor no encontrado");
      }

      // Obtener cotizaciones asignadas al asesor
      const assignments = await prisma.advisorQuotation.findMany({
        where: { advisorId },
        include: {
          quotation: {
            select: {
              id: true,
              status: true,
              createdAt: true,
              authorizedAt: true,
              paidAt: true,
              finalTotal: true,
            },
          },
        },
      });

      // Calcular métricas básicas
      const totalAssignments = assignments.length;
      const assignmentsByStatus = assignments.reduce(
        (acc, assignment) => {
          const status = assignment.status;
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        },
        {} as Record<AdvisorQuotationStatus, number>
      );

      // Calcular tasa de conversión (de ASSIGNED a PAID)
      const paidAssignments = assignments.filter(
        (a) =>
          a.status === AdvisorQuotationStatus.PAID || a.quotation.status === QuotationStatus.PAID
      ).length;
      const conversionRate = totalAssignments > 0 ? (paidAssignments / totalAssignments) * 100 : 0;

      // Calcular pipeline
      const pipeline = {
        assigned: assignments.filter((a) => a.status === AdvisorQuotationStatus.ASSIGNED).length,
        inNegotiation: assignments.filter((a) => a.status === AdvisorQuotationStatus.IN_NEGOTIATION)
          .length,
        pendingAuthorization: assignments.filter(
          (a) => a.status === AdvisorQuotationStatus.PENDING_AUTHORIZATION
        ).length,
        authorized: assignments.filter((a) => a.status === AdvisorQuotationStatus.AUTHORIZED)
          .length,
        paid: assignments.filter((a) => a.status === AdvisorQuotationStatus.PAID).length,
        closed: assignments.filter((a) => a.status === AdvisorQuotationStatus.CLOSED).length,
        dismissed: assignments.filter((a) => a.status === AdvisorQuotationStatus.DISMISSED).length,
      };

      // Calcular valor total de cotizaciones pagadas
      const totalRevenue = assignments
        .filter(
          (a) =>
            a.status === AdvisorQuotationStatus.PAID || a.quotation.status === QuotationStatus.PAID
        )
        .reduce((sum, a) => sum + Number(a.quotation.finalTotal), 0);

      // Obtener estadísticas de interacciones
      const interactions = await prisma.quotationInteraction.findMany({
        where: { advisorId },
        select: {
          contactType: true,
          createdAt: true,
        },
      });

      const interactionsByType = interactions.reduce(
        (acc, interaction) => {
          const type = interaction.contactType;
          acc[type] = (acc[type] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>
      );

      const totalInteractions = interactions.length;
      const interactionsLast30Days = interactions.filter(
        (i) => i.createdAt.getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000
      ).length;

      // Obtener estadísticas de tareas
      const tasks = await prisma.quotationTask.findMany({
        where: { advisorId },
        select: {
          status: true,
          priority: true,
          dueDate: true,
          completedAt: true,
        },
      });

      const tasksByStatus = tasks.reduce(
        (acc, task) => {
          const status = task.status;
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>
      );

      const totalTasks = tasks.length;
      const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;
      const pendingTasks = tasks.filter((t) => t.status === "PENDING").length;
      const overdueTasks = tasks.filter(
        (t) => t.dueDate && t.dueDate < new Date() && t.status !== "COMPLETED"
      ).length;

      // Calcular tiempo promedio por etapa
      const timeMetrics = await this.calculateAverageTimePerStage(assignments);

      return {
        advisor: {
          id: advisor.id,
          customId: advisor.customId,
          name: advisor.user.name,
        },
        quotations: {
          total: totalAssignments,
          byStatus: assignmentsByStatus,
          conversionRate: Math.round(conversionRate * 100) / 100,
          pipeline,
          totalRevenue,
        },
        interactions: {
          total: totalInteractions,
          last30Days: interactionsLast30Days,
          byType: interactionsByType,
        },
        tasks: {
          total: totalTasks,
          completed: completedTasks,
          pending: pendingTasks,
          overdue: overdueTasks,
          byStatus: tasksByStatus,
        },
        averageTimePerStage: timeMetrics,
      };
    } catch (error) {
      logger.error({ error, advisorId }, "Error getting advisor metrics");
      throw error;
    }
  }

  /**
   * Calcular tiempo promedio por etapa
   */
  private static async calculateAverageTimePerStage(assignments: any[]) {
    const timeMetrics: {
      assignedToNegotiation: number[];
      negotiationToPendingAuth: number[];
      pendingAuthToAuthorized: number[];
      authorizedToPaid: number[];
    } = {
      assignedToNegotiation: [],
      negotiationToPendingAuth: [],
      pendingAuthToAuthorized: [],
      authorizedToPaid: [],
    };

    for (const assignment of assignments) {
      const statusHistory = await prisma.quotationStatusHistory.findMany({
        where: { quotationId: assignment.quotationId },
        orderBy: { changedAt: "asc" },
      });

      // Calcular tiempos entre estados
      const assignedTime = assignment.assignedAt;
      const negotiationTime = statusHistory.find(
        (s) => s.status === QuotationStatus.ASSIGNED
      )?.changedAt;
      const pendingAuthTime = statusHistory.find(
        (s) => s.status === QuotationStatus.PENDING_AUTHORIZATION
      )?.changedAt;
      const authorizedTime = assignment.quotation.authorizedAt;
      const paidTime = assignment.quotation.paidAt;

      if (assignedTime && negotiationTime) {
        const diff = negotiationTime.getTime() - assignedTime.getTime();
        timeMetrics.assignedToNegotiation.push(diff);
      }

      if (negotiationTime && pendingAuthTime) {
        const diff = pendingAuthTime.getTime() - negotiationTime.getTime();
        timeMetrics.negotiationToPendingAuth.push(diff);
      }

      if (pendingAuthTime && authorizedTime) {
        const diff = authorizedTime.getTime() - pendingAuthTime.getTime();
        timeMetrics.pendingAuthToAuthorized.push(diff);
      }

      if (authorizedTime && paidTime) {
        const diff = paidTime.getTime() - authorizedTime.getTime();
        timeMetrics.authorizedToPaid.push(diff);
      }
    }

    return {
      assignedToNegotiation:
        timeMetrics.assignedToNegotiation.length > 0
          ? timeMetrics.assignedToNegotiation.reduce((a, b) => a + b, 0) /
            timeMetrics.assignedToNegotiation.length /
            (1000 * 60 * 60) // Convertir a horas
          : 0,
      negotiationToPendingAuth:
        timeMetrics.negotiationToPendingAuth.length > 0
          ? timeMetrics.negotiationToPendingAuth.reduce((a, b) => a + b, 0) /
            timeMetrics.negotiationToPendingAuth.length /
            (1000 * 60 * 60)
          : 0,
      pendingAuthToAuthorized:
        timeMetrics.pendingAuthToAuthorized.length > 0
          ? timeMetrics.pendingAuthToAuthorized.reduce((a, b) => a + b, 0) /
            timeMetrics.pendingAuthToAuthorized.length /
            (1000 * 60 * 60)
          : 0,
      authorizedToPaid:
        timeMetrics.authorizedToPaid.length > 0
          ? timeMetrics.authorizedToPaid.reduce((a, b) => a + b, 0) /
            timeMetrics.authorizedToPaid.length /
            (1000 * 60 * 60)
          : 0,
    };
  }

  /**
   * Calcular tasa de conversión
   */
  static async getConversionRate(advisorId: string): Promise<number> {
    try {
      const assignments = await prisma.advisorQuotation.findMany({
        where: { advisorId },
      });

      const total = assignments.length;
      const paid = assignments.filter((a) => a.status === AdvisorQuotationStatus.PAID).length;

      return total > 0 ? (paid / total) * 100 : 0;
    } catch (error) {
      logger.error({ error, advisorId }, "Error calculating conversion rate");
      throw error;
    }
  }

  /**
   * Obtener pipeline de cotizaciones
   */
  static async getQuotationPipeline(advisorId: string) {
    try {
      const assignments = await prisma.advisorQuotation.findMany({
        where: { advisorId },
      });

      return {
        assigned: assignments.filter((a) => a.status === AdvisorQuotationStatus.ASSIGNED).length,
        inNegotiation: assignments.filter((a) => a.status === AdvisorQuotationStatus.IN_NEGOTIATION)
          .length,
        pendingAuthorization: assignments.filter(
          (a) => a.status === AdvisorQuotationStatus.PENDING_AUTHORIZATION
        ).length,
        authorized: assignments.filter((a) => a.status === AdvisorQuotationStatus.AUTHORIZED)
          .length,
        paid: assignments.filter((a) => a.status === AdvisorQuotationStatus.PAID).length,
        closed: assignments.filter((a) => a.status === AdvisorQuotationStatus.CLOSED).length,
        dismissed: assignments.filter((a) => a.status === AdvisorQuotationStatus.DISMISSED).length,
      };
    } catch (error) {
      logger.error({ error, advisorId }, "Error getting quotation pipeline");
      throw error;
    }
  }
}
