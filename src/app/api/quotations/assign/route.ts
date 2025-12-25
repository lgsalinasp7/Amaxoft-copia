import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AdvisorQuotationStatus, QuotationStatus } from "@prisma/client";

const assignQuotationSchema = z.object({
  quotationId: z.string().min(1, "ID de cotización requerido"),
  advisorId: z.string().min(1, "ID de asesor requerido"),
  reason: z.string().optional(),
});

/**
 * @swagger
 * /api/quotations/assign:
 *   post:
 *     summary: Asignar cotización manualmente
 *     description: Permite a un administrador asignar una cotización a un asesor específico
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quotationId
 *               - advisorId
 *             properties:
 *               quotationId:
 *                 type: string
 *                 example: "quot_123"
 *               advisorId:
 *                 type: string
 *                 example: "adv_123"
 *               reason:
 *                 type: string
 *                 example: "Asignación manual por carga de trabajo"
 *     responses:
 *       200:
 *         description: Cotización asignada exitosamente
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
 *                     assignmentId:
 *                       type: string
 *                       example: "assign_123"
 *                     quotationId:
 *                       type: string
 *                       example: "quot_123"
 *                     advisorId:
 *                       type: string
 *                       example: "adv_123"
 *                     status:
 *                       type: string
 *                       example: "ASSIGNED"
 *                     assignedAt:
 *                       type: string
 *                       format: date-time
 *                     timerExpiresAt:
 *                       type: string
 *                       format: date-time
 *                     assignedBy:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                           example: "Admin User"
 *                         customId:
 *                           type: string
 *                           example: "ADM1-000001"
 *                 message:
 *                   type: string
 *                   example: "Cotización asignada exitosamente"
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permisos para asignar cotizaciones
 *       404:
 *         description: Cotización o asesor no encontrado
 *       409:
 *         description: La cotización ya está asignada
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  try {
    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;

    // Verificar que el usuario tenga permisos para asignar cotizaciones
    const allowedRoles = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];
    if (!allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { success: false, error: "No tienes permisos para asignar cotizaciones" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = assignQuotationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { quotationId, advisorId, reason } = validation.data;

    // Verificar que la cotización existe
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        advisorQuotations: {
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
        },
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    // Verificar que la cotización esté disponible para asignación
    if (quotation.status !== "OPEN") {
      return NextResponse.json(
        { success: false, error: "La cotización no está disponible para asignación" },
        { status: 409 }
      );
    }

    // Verificar que no esté ya asignada
    if (quotation.advisorQuotations.length > 0) {
      const assignedAdvisor = quotation.advisorQuotations[0].advisor.user;
      return NextResponse.json(
        {
          success: false,
          error: `La cotización ya está asignada a ${assignedAdvisor.name} (${assignedAdvisor.customId})`,
        },
        { status: 409 }
      );
    }

    // Verificar que el asesor existe y está activo
    const advisor = await prisma.advisor.findUnique({
      where: { id: advisorId },
      include: {
        user: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    });

    if (!advisor) {
      return NextResponse.json({ success: false, error: "Asesor no encontrado" }, { status: 404 });
    }

    if (!advisor.isActive) {
      return NextResponse.json(
        { success: false, error: "El asesor está inactivo" },
        { status: 409 }
      );
    }

    // Calcular fecha de expiración del timer (24 horas desde ahora)
    const timerExpiresAt = new Date();
    timerExpiresAt.setHours(timerExpiresAt.getHours() + 24);

    // Crear la asignación
    const assignment = await prisma.advisorQuotation.create({
      data: {
        advisorId: advisorId,
        quotationId: quotationId,
        assignedBy: user.id,
        status: AdvisorQuotationStatus.ASSIGNED,
        assignedAt: new Date(),
        timerExpiresAt: timerExpiresAt,
        notes: reason || "Asignación manual por administrador",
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
        quotation: {
          select: {
            consecutiveNumber: true,
            clientName: true,
            finalTotal: true,
          },
        },
        assigner: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    });

    // Actualizar el estado de la cotización
    await prisma.quotation.update({
      where: { id: quotationId },
      data: {
        status: QuotationStatus.ASSIGNED,
        updatedAt: new Date(),
      },
    });

    // Crear historial de estado
    await prisma.quotationStatusHistory.create({
      data: {
        quotationId: quotationId,
        status: QuotationStatus.ASSIGNED,
        changedBy: user.id,
        reason: `Asignada manualmente a ${advisor.user.name} (${advisor.user.customId}) por ${user.customId}${reason ? ` - ${reason}` : ""}`,
        changedAt: new Date(),
      },
    });

    logger.info(
      {
        quotationId: quotation.id,
        consecutiveNumber: quotation.consecutiveNumber,
        advisorId: advisor.id,
        advisorName: advisor.user.name,
        assignedBy: user.customId,
      },
      "Quotation assigned"
    );

    return NextResponse.json({
      success: true,
      data: {
        assignmentId: assignment.id,
        quotationId: quotationId,
        advisorId: advisorId,
        status: AdvisorQuotationStatus.ASSIGNED,
        assignedAt: assignment.assignedAt,
        timerExpiresAt: timerExpiresAt,
        assignedBy: assignment.assignedBy,
      },
      message: "Cotización asignada exitosamente",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
