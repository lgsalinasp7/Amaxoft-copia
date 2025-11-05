import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { TimerService } from "@/services/timerService";

const quotationIdParamsSchema = z.object({
  id: z.string().min(1),
});

/**
 * @swagger
 * /api/quotations/{id}/timer:
 *   get:
 *     summary: Obtener estado del timer de una cotización
 *     description: Obtiene el estado actual del timer de 24 horas de una cotización asignada
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la cotización
 *     responses:
 *       200:
 *         description: Estado del timer obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     quotationId:
 *                       type: string
 *                       example: "quot_123"
 *                     consecutiveNumber:
 *                       type: string
 *                       example: "COT-000001"
 *                     status:
 *                       type: string
 *                       enum: [GREEN, YELLOW, RED, EXPIRED]
 *                       example: "GREEN"
 *                     timeRemaining:
 *                       type: string
 *                       example: "12 horas 30 minutos"
 *                     hoursRemaining:
 *                       type: integer
 *                       example: 12
 *                     minutesRemaining:
 *                       type: integer
 *                       example: 30
 *                     isExpired:
 *                       type: boolean
 *                       example: false
 *                     alertLevel:
 *                       type: integer
 *                       example: 1
 *                     assignedAt:
 *                       type: string
 *                       format: date-time
 *                     timerExpiresAt:
 *                       type: string
 *                       format: date-time
 *                     advisor:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                           example: "Juan Pérez"
 *                         customId:
 *                           type: string
 *                           example: "ASIN-000001"
 *       404:
 *         description: Cotización no encontrada o no asignada
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;

    // Obtener parámetros
    const resolvedParams = await params;

    // Validación de parámetros
    const paramsValidation = quotationIdParamsSchema.safeParse(resolvedParams);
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

    const { id: quotationId } = paramsValidation.data;

    // Obtener la cotización con su asignación
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        advisorQuotations: {
          where: {
            status: "ASSIGNED",
          },
          include: {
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
          orderBy: {
            assignedAt: "desc",
          },
          take: 1,
        },
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    // Verificar que la cotización esté asignada
    if (quotation.advisorQuotations.length === 0) {
      return NextResponse.json(
        { success: false, error: "La cotización no está asignada" },
        { status: 404 }
      );
    }

    const assignment = quotation.advisorQuotations[0];
    const advisor = assignment.advisor;

    // Calcular estado del timer
    const timerStatus = TimerService.calculateTimerStatus(
      assignment.assignedAt,
      assignment.timerExpiresAt || new Date()
    );

    // Si la cotización está expirada, actualizar el estado en la base de datos
    if (timerStatus.isExpired && quotation.status !== "EXPIRED") {
      await TimerService.markQuotationAsExpired(
        quotationId,
        `Timer expirado - Asesor ${advisor.user.name} no aprobó en 24 horas`
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        quotationId: quotation.id,
        consecutiveNumber: quotation.consecutiveNumber,
        status: timerStatus.status,
        timeRemaining: timerStatus.timeRemaining,
        hoursRemaining: timerStatus.hoursRemaining,
        minutesRemaining: timerStatus.minutesRemaining,
        isExpired: timerStatus.isExpired,
        alertLevel: timerStatus.alertLevel,
        assignedAt: assignment.assignedAt,
        timerExpiresAt: assignment.timerExpiresAt,
        advisor: {
          name: advisor.user.name,
          customId: advisor.user.customId,
        },
      },
    });
  } catch (error) {
    console.error("Error en GET /api/quotations/[id]/timer:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
