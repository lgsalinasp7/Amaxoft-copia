import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/lib/middleware-modules/auth";
import { validateBody } from "@/lib/middleware-modules/validation";
import { handleApiError } from "@/lib/error-handler";
import { mercadoPagoService } from "@/services/mercadoPagoService";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { PaymentStatus } from "@prisma/client";

// Esquema de validación
const processBrickSchema = z.object({
  quotationId: z.string().min(1, "ID de cotización requerido"),
  paymentId: z.string().min(1, "ID de pago de Mercado Pago requerido"),
  formData: z.any().optional(), // Datos adicionales del Brick
});

/**
 * POST /api/payments/process-brick
 * Procesar pago después de que el Payment Brick lo haya procesado
 *
 * Flujo:
 * 1. Payment Brick procesa el pago en Mercado Pago
 * 2. Brick retorna payment_id al frontend
 * 3. Frontend envía payment_id a este endpoint
 * 4. Este endpoint verifica el pago con Mercado Pago
 * 5. Actualiza el estado en la base de datos
 */
export async function POST(request: NextRequest) {
  try {
    // Autenticación
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const { user } = authResult.context!;

    // Validación del body
    const bodyResult = await validateBody(request, processBrickSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const { quotationId, paymentId, formData } = bodyResult.data!;

    logger.info(
      { userId: user.id, quotationId, paymentId },
      "Processing payment from Payment Brick"
    );

    // Verificar que la cotización existe y pertenece al usuario
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        membership: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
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

    if (quotation.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: "No tienes permiso para acceder a esta cotización" },
        { status: 403 }
      );
    }

    // Verificar el pago con Mercado Pago
    let mercadoPagoPayment;
    try {
      mercadoPagoPayment = await mercadoPagoService.getPayment(paymentId);
    } catch (error) {
      logger.error({ error, paymentId }, "Error getting payment from Mercado Pago");
      return NextResponse.json(
        { success: false, error: "Error al verificar el pago con Mercado Pago" },
        { status: 500 }
      );
    }

    logger.info(
      {
        paymentId,
        status: mercadoPagoPayment.status,
        statusDetail: mercadoPagoPayment.status_detail,
      },
      "Payment retrieved from Mercado Pago"
    );

    // Mapear estado de Mercado Pago a nuestro sistema
    const mapMercadoPagoStatus = (mpStatus: string): PaymentStatus => {
      switch (mpStatus) {
        case "approved":
          return PaymentStatus.COMPLETED;
        case "pending":
        case "in_process":
          return PaymentStatus.PENDING;
        case "rejected":
        case "cancelled":
          return PaymentStatus.FAILED;
        default:
          return PaymentStatus.PENDING;
      }
    };

    const paymentStatus = mapMercadoPagoStatus(mercadoPagoPayment.status || "pending");

    // Si el pago fue aprobado, completar el proceso
    if (paymentStatus === PaymentStatus.COMPLETED) {
      // Actualizar usuario: marcar como compra completada
      await prisma.user.update({
        where: { id: user.id },
        data: {
          hasCompletedPurchase: true,
          purchaseDate: new Date(),
        },
      });

      // Actualizar cotización: marcar como pagada
      await prisma.quotation.update({
        where: { id: quotationId },
        data: {
          status: "PAID",
        },
      });

      // Crear historial de membresía si hay membresía
      if (quotation.membershipId && quotation.membership) {
        await prisma.membershipHistory.create({
          data: {
            userId: user.id,
            membershipId: quotation.membershipId,
            startDate: new Date(),
            endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 año
            status: "ACTIVE",
            price: quotation.membership.price || 0,
          },
        });
      }

      logger.info(
        { userId: user.id, quotationId, paymentId },
        "Payment completed successfully - user granted access to dashboard"
      );

      return NextResponse.json({
        success: true,
        data: {
          payment_id: paymentId,
          status: paymentStatus,
          quotationId,
          dashboardAccess: true,
        },
        message: "Pago procesado exitosamente. Acceso al dashboard habilitado.",
      });
    } else if (paymentStatus === PaymentStatus.PENDING) {
      // Pago pendiente (ej: PSE)
      logger.info(
        { userId: user.id, quotationId, paymentId, status: mercadoPagoPayment.status },
        "Payment is pending"
      );

      return NextResponse.json({
        success: true,
        data: {
          payment_id: paymentId,
          status: paymentStatus,
          quotationId,
          dashboardAccess: false,
        },
        message: "Pago pendiente de confirmación. Te notificaremos cuando se apruebe.",
      });
    } else {
      // Pago rechazado o fallido
      logger.warn(
        {
          userId: user.id,
          quotationId,
          paymentId,
          status: mercadoPagoPayment.status,
          statusDetail: mercadoPagoPayment.status_detail,
        },
        "Payment failed or rejected"
      );

      return NextResponse.json(
        {
          success: false,
          error: `Pago rechazado: ${mercadoPagoPayment.status_detail || "Error desconocido"}`,
          data: {
            payment_id: paymentId,
            status: paymentStatus,
            status_detail: mercadoPagoPayment.status_detail,
          },
        },
        { status: 400 }
      );
    }
  } catch (error) {
    logger.error({ error }, "Error processing payment from Payment Brick");
    return handleApiError(error);
  }
}
