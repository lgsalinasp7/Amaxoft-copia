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
 * @swagger
 * /api/payments/process-brick:
 *   post:
 *     summary: Procesar pago desde Payment Brick de Mercado Pago
 *     description: |
 *       Procesa y verifica un pago después de que el Payment Brick lo haya procesado en el frontend.
 *       Flujo:
 *       1. Payment Brick procesa el pago en Mercado Pago
 *       2. Brick retorna payment_id al frontend
 *       3. Frontend envía payment_id a este endpoint
 *       4. Este endpoint verifica el pago con Mercado Pago
 *       5. Actualiza el estado en la base de datos
 *     tags: [Pagos]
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
 *               - paymentId
 *             properties:
 *               quotationId:
 *                 type: string
 *                 description: ID de la cotización asociada al pago
 *                 example: "cm123456789"
 *               paymentId:
 *                 type: string
 *                 description: ID del pago retornado por Mercado Pago
 *                 example: "mp_pay_987654321"
 *               formData:
 *                 type: object
 *                 description: Datos adicionales del Brick (opcional)
 *     responses:
 *       200:
 *         description: Pago procesado exitosamente (aprobado o pendiente)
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
 *                     payment_id:
 *                       type: string
 *                       example: "mp_pay_987654321"
 *                     status:
 *                       type: string
 *                       enum: [PAYMENT_VALIDATING, PENDING]
 *                       example: "PAYMENT_VALIDATING"
 *                     quotationId:
 *                       type: string
 *                       example: "cm123456789"
 *                     dashboardAccess:
 *                       type: boolean
 *                       example: false
 *                 message:
 *                   type: string
 *                   example: "Pago recibido exitosamente. Pendiente de validacion por nuestro equipo."
 *       400:
 *         description: Pago rechazado o fallido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Pago rechazado: cc_rejected_other_reason"
 *                 data:
 *                   type: object
 *                   properties:
 *                     payment_id:
 *                       type: string
 *                     status:
 *                       type: string
 *                       enum: [FAILED]
 *                     status_detail:
 *                       type: string
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: No tienes permiso para acceder a esta cotización
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Cotización no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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

    // Si el pago fue aprobado por Mercado Pago, marcarlo como pendiente de validacion
    // El asesor validara el pago y habilitara el acceso al dashboard
    if (paymentStatus === PaymentStatus.COMPLETED) {
      // Actualizar cotización: marcar como pago en validacion
      // NO actualizar hasCompletedPurchase todavia - eso lo hace el asesor
      await prisma.quotation.update({
        where: { id: quotationId },
        data: {
          status: "PAYMENT_VALIDATING", // Nuevo status: pago recibido, pendiente validacion
          paidAt: new Date(), // Registrar cuando se recibio el pago
        },
      });

      // NO crear historial de membresia todavia - eso lo hace el asesor al validar

      logger.info(
        { userId: user.id, quotationId, paymentId },
        "Payment received successfully - pending validation by advisor"
      );

      return NextResponse.json({
        success: true,
        data: {
          payment_id: paymentId,
          status: "PAYMENT_VALIDATING",
          quotationId,
          dashboardAccess: false, // NO dar acceso todavia
        },
        message: "Pago recibido exitosamente. Pendiente de validacion por nuestro equipo.",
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
