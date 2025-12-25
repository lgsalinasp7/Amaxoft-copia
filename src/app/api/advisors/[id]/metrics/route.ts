import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AdvisorQuotationStatus, QuotationStatus } from "@prisma/client";

const advisorIdParamsSchema = z.object({
  id: z.string().min(1),
});

/**
 * @swagger
 * /api/advisors/{id}/metrics:
 *   get:
 *     summary: Obtener métricas del asesor
 *     description: Calcula métricas de rendimiento del asesor incluyendo conversión, tiempo promedio, interacciones y tareas
 *     tags: [Asesores]
 *     security:
 *       - bearerAuth: []
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const { id: advisorId } = await params;

    // Validar parámetros
    const paramsValidation = advisorIdParamsSchema.safeParse({ id: advisorId });
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: paramsValidation.error.issues,
        },
        { status: 400 }
      );
    }

    // Verificar que el asesor existe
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
      return NextResponse.json({ success: false, error: "Asesor no encontrado" }, { status: 404 });
    }

    // Verificar permisos: asesores solo pueden ver sus propias métricas
    const isAdmin = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role);
    const isAdvisor = ["ASIN", "ASEX"].includes(user.role);

    if (isAdvisor) {
      if (advisor.userId !== user.id) {
        return NextResponse.json(
          { success: false, error: "No tienes permisos para ver estas métricas" },
          { status: 403 }
        );
      }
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
      (a) => a.status === AdvisorQuotationStatus.PAID || a.quotation.status === QuotationStatus.PAID
    ).length;
    const conversionRate = totalAssignments > 0 ? (paidAssignments / totalAssignments) * 100 : 0;

    // Calcular tiempo promedio por etapa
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

    const averageTimePerStage = {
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

    // Calcular pipeline de cotizaciones
    const pipeline = {
      assigned: assignments.filter((a) => a.status === AdvisorQuotationStatus.ASSIGNED).length,
      inNegotiation: assignments.filter((a) => a.status === AdvisorQuotationStatus.IN_NEGOTIATION)
        .length,
      pendingAuthorization: assignments.filter(
        (a) => a.status === AdvisorQuotationStatus.PENDING_AUTHORIZATION
      ).length,
      authorized: assignments.filter((a) => a.status === AdvisorQuotationStatus.AUTHORIZED).length,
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

    const metrics = {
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
      averageTimePerStage,
    };

    return NextResponse.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
