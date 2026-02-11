import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { paymentService } from "@/services/paymentService";
import { mercadoPagoService } from "@/services/mercadoPagoService";
import { FEATURE_FLAGS } from "@/lib/config";

/**
 * POST /api/webhooks/mercado-pago
 * Webhook para recibir notificaciones de Mercado Pago
 *
 * Documentación: https://www.mercadopago.com.co/developers/es/docs/your-integrations/notifications/webhooks
 */

/**
 * @swagger
 * /api/webhooks/mercado-pago:
 *   post:
 *     summary: Webhook de Mercado Pago
 *     description: Recibe notificaciones de eventos de Mercado Pago (pagos, suscripciones, etc).
 *     tags: [Webhooks]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Payload enviado por Mercado Pago
 *     responses:
 *       200:
 *         description: Notificación recibida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *       400:
 *         description: Error de validación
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
  const startTime = Date.now();

  try {
    // Obtener headers de seguridad de Mercado Pago
    const signature = request.headers.get("x-signature");
    const xRequestId = request.headers.get("x-request-id");
    const userAgent = request.headers.get("user-agent");

    const webhookData = await request.json();

    logger.info(
      {
        type: webhookData.type,
        action: webhookData.action,
        dataId: webhookData.data?.id,
        hasSignature: !!signature,
        hasRequestId: !!xRequestId,
        userAgent,
      },
      "Webhook received from Mercado Pago"
    );

    // Validación 1: Verificar formato del webhook
    if (!webhookData.type || !webhookData.data || !webhookData.data.id) {
      logger.warn(
        {
          webhookData,
          hasType: !!webhookData.type,
          hasData: !!webhookData.data,
          hasDataId: !!webhookData.data?.id,
        },
        "Invalid webhook format"
      );
      return NextResponse.json(
        { success: false, error: "Formato de webhook inválido: falta type, data o data.id" },
        { status: 400 }
      );
    }

    // Validación 2: Verificar que viene de Mercado Pago (user agent)
    if (userAgent && !userAgent.includes("MercadoPago")) {
      logger.warn(
        { userAgent, dataId: webhookData.data.id },
        "Suspicious webhook: unexpected user agent"
      );
      // No rechazamos aún, pero logueamos para monitoreo
    }

    // Validación 3: Validar firma del webhook (CRÍTICO en producción)
    if (FEATURE_FLAGS.VALIDATE_WEBHOOK_SIGNATURE) {
      if (!signature || !xRequestId) {
        logger.error(
          { hasSignature: !!signature, hasRequestId: !!xRequestId, dataId: webhookData.data.id },
          "Missing required security headers for webhook validation"
        );
        return NextResponse.json(
          { success: false, error: "Faltan headers de seguridad requeridos" },
          { status: 401 }
        );
      }

      const isValid = mercadoPagoService.validateWebhookSignature(
        signature,
        xRequestId,
        webhookData.data.id
      );

      if (!isValid) {
        logger.error(
          {
            signaturePrefix: signature.substring(0, 20),
            xRequestId,
            dataId: webhookData.data.id,
          },
          "Webhook signature validation FAILED - possible attack or misconfiguration"
        );
        return NextResponse.json(
          { success: false, error: "Firma de webhook inválida" },
          { status: 401 }
        );
      }

      logger.info({ dataId: webhookData.data.id }, "Webhook signature validated successfully");
    } else {
      logger.warn(
        { dataId: webhookData.data.id },
        "Webhook signature validation is DISABLED - only use in development"
      );
    }

    // Validación 4: Verificar tipo de webhook
    const supportedTypes = ["payment", "preapproval"]; // payment y subscriptions
    if (!supportedTypes.includes(webhookData.type)) {
      logger.info(
        { type: webhookData.type, dataId: webhookData.data.id },
        "Webhook type not supported, ignoring"
      );
      // Retornar 200 para que MP no reintente
      return NextResponse.json({
        success: true,
        message: `Webhook type ${webhookData.type} no está configurado para procesarse`,
      });
    }

    // Procesar webhooks según tipo
    if (webhookData.type === "payment") {
      await paymentService.processWebhook(webhookData);

      const processingTime = Date.now() - startTime;
      logger.info(
        {
          paymentId: webhookData.data.id,
          action: webhookData.action,
          processingTime: `${processingTime}ms`,
        },
        "Payment webhook processed successfully"
      );
    } else if (webhookData.type === "preapproval") {
      // TODO: Implementar procesamiento de webhooks de suscripciones
      logger.info(
        { subscriptionId: webhookData.data.id, action: webhookData.action },
        "Subscription webhook received (processing not implemented yet)"
      );
    }

    // Mercado Pago requiere una respuesta 200 para confirmar recepción
    return NextResponse.json({
      success: true,
      message: "Webhook procesado exitosamente",
      processed: {
        type: webhookData.type,
        id: webhookData.data.id,
        action: webhookData.action,
      },
    });
  } catch (error) {
    const processingTime = Date.now() - startTime;

    logger.error(
      {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        processingTime: `${processingTime}ms`,
      },
      "Error processing MercadoPago webhook"
    );

    // Retornar 500 para que Mercado Pago reintente el webhook
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
