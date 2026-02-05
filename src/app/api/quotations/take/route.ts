import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AdvisorQuotationStatus,
  QuotationStatus,
  NotificationType,
  NotificationChannel,
  AdvisorType,
  Prisma,
} from "@prisma/client";
import { notificationService } from "@/services/notificationService";

const takeQuotationSchema = z.object({
  quotationId: z.string().min(1, "ID de cotización requerido"),
});

/**
 * @swagger
 * /api/quotations/take:
 *   post:
 *     summary: Tomar una cotización disponible
 *     description: Permite a un asesor tomar una cotización disponible (self-service)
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
 *             properties:
 *               quotationId:
 *                 type: string
 *                 example: "quot_123"
 *     responses:
 *       200:
 *         description: Cotización tomada exitosamente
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
 *                       description: "Fecha y hora de expiración del timer de 24 horas"
 *                 message:
 *                   type: string
 *                   example: "Cotización tomada exitosamente. Tienes 24 horas para aprobarla."
 *       400:
 *         description: Datos de entrada inválidos o cotización no disponible
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permisos para tomar cotizaciones
 *       404:
 *         description: Cotización no encontrada
 *       409:
 *         description: La cotización ya está asignada
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  try {
    // Autenticación y autorización - Permitir asesores y administradores
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;

    // Verificar que el usuario sea un asesor o administrador
    const allowedRoles = ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];
    if (!allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { success: false, error: "No tienes permisos para tomar cotizaciones" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = takeQuotationSchema.safeParse(body);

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

    const { quotationId } = validation.data;

    // Verificar que la cotización existe y está disponible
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

    // Verificar que la cotización esté disponible (estado OPEN)
    if (quotation.status !== "OPEN") {
      return NextResponse.json(
        { success: false, error: "La cotización no está disponible para ser tomada" },
        { status: 409 }
      );
    }

    // Verificar que no esté ya asignada
    if (quotation.advisorQuotations.length > 0) {
      const assignedAdvisor = quotation.advisorQuotations[0].advisor?.user;
      if (assignedAdvisor) {
        return NextResponse.json(
          {
            success: false,
            error: `La cotización ya está asignada a ${assignedAdvisor.name} (${assignedAdvisor.customId})`,
          },
          { status: 409 }
        );
      }
    }

    // Para administradores, crear una asignación directa sin necesidad de perfil de asesor
    // Para asesores, verificar que tengan perfil de asesor activo
    let advisor: Prisma.AdvisorGetPayload<{
      include: {
        user: {
          select: {
            name: true;
            customId: true;
          };
        };
      };
    }> | null;

    if (["ASIN", "ASEX"].includes(user.role)) {
      // Buscar perfil de asesor
      advisor = await prisma.advisor.findFirst({
        where: { userId: user.id },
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
        return NextResponse.json(
          { success: false, error: "No se encontró el perfil de asesor" },
          { status: 404 }
        );
      }

      // Verificar que el asesor esté activo
      if (!advisor.isActive) {
        return NextResponse.json(
          { success: false, error: "Tu cuenta de asesor está inactiva" },
          { status: 403 }
        );
      }
    } else {
      // Para administradores, crear un registro temporal de asesor si no existe
      advisor = await prisma.advisor.findFirst({
        where: { userId: user.id },
        include: {
          user: {
            select: {
              name: true,
              customId: true,
            },
          },
        },
      });

      // Si no existe, crear uno temporal para la asignación
      if (!advisor) {
        advisor = await prisma.advisor.create({
          data: {
            userId: user.id,
            customId: user.customId,
            advisorType: AdvisorType.INTERNAL,
            specialization: ["Administración"],
            region: "General",
            territory: ["General"],
            commissionRate: 0,
            performanceScore: 0,
            isActive: true,
            hireDate: new Date(),
          },
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        });
      }
    }

    // Calcular fecha de expiración del timer (24 horas desde ahora)
    const timerExpiresAt = new Date();
    timerExpiresAt.setHours(timerExpiresAt.getHours() + 24);

    // Crear la asignación
    const assignment = await prisma.advisorQuotation.create({
      data: {
        advisorId: advisor.id,
        quotationId: quotationId,
        assignedBy: user.id,
        status: AdvisorQuotationStatus.ASSIGNED,
        assignedAt: new Date(),
        timerExpiresAt: timerExpiresAt,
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
        reason: `Asignada automáticamente a ${advisor.user?.name || user.email} (${advisor.user?.customId || user.customId})`,
        changedAt: new Date(),
      },
    });

    logger.info(
      {
        quotationId: quotation.id,
        consecutiveNumber: quotation.consecutiveNumber,
        advisorId: advisor.id,
        advisorName: advisor.user?.name || (user as any).name || user.email,
      },
      "Quotation taken by advisor"
    );

    // Enviar notificaciones a admins y CEOs
    try {
      const adminUsers = await prisma.user.findMany({
        where: {
          role: { in: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"] },
          isActive: true,
        },
        select: { id: true },
      });

      const advisorName = advisor.user?.name || (user as any).name || user.email;

      for (const admin of adminUsers) {
        if (admin.id !== user.id) {
          // No notificar al asesor mismo
          await notificationService.createNotification({
            userId: admin.id,
            type: NotificationType.QUOTATION_CREATED,
            title: "Cotización Asignada",
            message: `${advisorName} tomó la cotización ${quotation.consecutiveNumber} de ${quotation.clientName}`,
            channel: NotificationChannel.IN_APP,
            metadata: {
              quotationId,
              quotationNumber: quotation.consecutiveNumber,
              advisorId: advisor.id,
              advisorName,
            },
          });
        }
      }

      logger.info(
        { quotationId, notified: adminUsers.length },
        "Quotation assignment notifications sent"
      );
    } catch (notificationError) {
      logger.error(
        { error: notificationError },
        "Error sending quotation assignment notifications"
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        assignmentId: assignment.id,
        quotationId: quotationId,
        advisorId: advisor.id,
        status: AdvisorQuotationStatus.ASSIGNED,
        assignedAt: assignment.assignedAt,
        timerExpiresAt: timerExpiresAt,
        quotation: assignment.quotation,
        advisor: assignment.advisor,
      },
      message: "Cotización tomada exitosamente. Tienes 24 horas para aprobarla.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
