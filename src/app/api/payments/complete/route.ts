import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { logger } from "@/lib/logger";
import { handleApiError } from "@/lib/error-handler";
import { prisma } from "@/lib/prisma";
import { trackPaymentCompleted } from "@/lib/conversion-tracking";
import { notificationService } from "@/services/notificationService";
import { NotificationType, NotificationChannel } from "@prisma/client";

/**
 * @swagger
 * /api/payments/complete:
 *   post:
 *     summary: Registrar pago recibido (pendiente de validacion)
 *     description: Actualiza el estado de la cotizacion a PAYMENT_VALIDATING. El asesor validara el pago posteriormente.
 *     tags: [Pagos]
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
 *                 example: "COT-2025-00123"
 *               paymentId:
 *                 type: string
 *                 description: ID del pago de Mercado Pago (opcional)
 *     responses:
 *       200:
 *         description: Pago registrado exitosamente, pendiente de validacion
 *       400:
 *         description: Datos de entrada invalidos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  logger.info({}, "Payment registration process started");

  try {
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const { user } = authResult.context!;
    const body = await request.json();
    const { quotationId, paymentId } = body;

    if (!quotationId) {
      return NextResponse.json(
        { success: false, error: "ID de cotizacion requerido" },
        { status: 400 }
      );
    }

    logger.debug(
      { userId: user.id, email: user.email, quotationId, paymentId },
      "Processing payment registration"
    );

    // Buscar la cotizacion
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        membership: true,
        quotationItems: true,
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotizacion no encontrada" },
        { status: 404 }
      );
    }

    // Verificar que la cotizacion pertenece al usuario
    if (quotation.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: "No tienes permisos para esta cotizacion" },
        { status: 403 }
      );
    }

    // Verificar que la cotizacion esta en estado autorizado
    if (quotation.status !== "AUTHORIZED" && quotation.status !== "PAYMENT_VALIDATING") {
      // Si ya esta en PAYMENT_VALIDATING o PAID, no hacer nada
      if (quotation.status === "PAID") {
        return NextResponse.json({
          success: true,
          message: "Esta cotizacion ya fue pagada y validada.",
          data: {
            status: quotation.status,
            paidAt: quotation.paidAt,
          },
        });
      }

      return NextResponse.json(
        {
          success: false,
          error: `La cotizacion no esta en estado para pago. Estado actual: ${quotation.status}`,
        },
        { status: 400 }
      );
    }

    // Actualizar estado de la cotizacion a PAYMENT_VALIDATING
    // NO actualizar hasCompletedPurchase - eso lo hace el asesor al validar
    await prisma.quotation.update({
      where: { id: quotationId },
      data: {
        status: "PAYMENT_VALIDATING", // Pago recibido, pendiente validacion
        paidAt: new Date(), // Registrar cuando se recibio el pago
      },
    });

    // NO crear historial de membresia todavia - eso lo hace el asesor al validar
    // NO actualizar hasCompletedPurchase - eso lo hace el asesor al validar

    // Tracking de conversion: pago recibido
    trackPaymentCompleted({
      userId: user.id,
      userEmail: user.email,
      quotationId,
      quotationNumber: quotation.consecutiveNumber,
      amount: quotation.grandTotal?.toNumber() || 0,
      paymentId,
    });

    logger.info(
      { userId: user.id, email: user.email, quotationId, paymentId },
      "Payment registered successfully - pending validation by advisor"
    );

    // Enviar notificaciones a asesores y admins sobre pago pendiente de validación
    try {
      // Buscar el asesor asignado a esta cotización
      const advisorAssignment = await prisma.advisorQuotation.findFirst({
        where: { quotationId },
        include: {
          advisor: {
            include: {
              user: { select: { id: true, name: true } },
            },
          },
        },
      });

      // Notificar al asesor asignado
      if (advisorAssignment?.advisor?.user?.id) {
        await notificationService.createNotification({
          userId: advisorAssignment.advisor.user.id,
          type: NotificationType.PAYMENT_RECEIVED,
          title: "¡Pago Pendiente de Validación!",
          message: `El cliente ${quotation.clientName} ha realizado el pago para ${quotation.consecutiveNumber}. Requiere tu validación.`,
          channel: NotificationChannel.IN_APP,
          metadata: {
            quotationId,
            quotationNumber: quotation.consecutiveNumber,
            amount: quotation.grandTotal?.toNumber() || 0,
          },
        });
      }

      // Notificar a admins y CEOs
      const adminUsers = await prisma.user.findMany({
        where: {
          role: { in: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"] },
          isActive: true,
        },
        select: { id: true },
      });

      for (const admin of adminUsers) {
        await notificationService.createNotification({
          userId: admin.id,
          type: NotificationType.PAYMENT_RECEIVED,
          title: "Pago Pendiente de Validación",
          message: `Nuevo pago recibido de ${quotation.clientName} (${quotation.consecutiveNumber}) - Pendiente de validación`,
          channel: NotificationChannel.IN_APP,
          metadata: {
            quotationId,
            quotationNumber: quotation.consecutiveNumber,
            clientName: quotation.clientName,
            amount: quotation.grandTotal?.toNumber() || 0,
          },
        });
      }

      logger.info(
        { quotationId, advisorNotified: !!advisorAssignment, adminsNotified: adminUsers.length },
        "Payment received notifications sent"
      );
    } catch (notificationError) {
      logger.error({ error: notificationError }, "Error sending payment received notifications");
    }

    return NextResponse.json({
      success: true,
      message:
        "Pago recibido exitosamente. Nuestro equipo validara el pago y te notificara por email.",
      data: {
        status: "PAYMENT_VALIDATING",
        paidAt: new Date(),
        // hasCompletedPurchase sigue siendo false hasta que el asesor valide
        hasCompletedPurchase: false,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
