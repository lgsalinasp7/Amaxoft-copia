import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/lib/middleware-modules/auth";
import { validateBody } from "@/lib/middleware-modules/validation";
import { handleApiError } from "@/lib/error-handler";
import { mercadoPagoService } from "@/services/mercadoPagoService";
import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";

// Esquema de validación
const createPreferenceSchema = z.object({
  quotationId: z.string().min(1, "ID de cotización requerido"),
  amount: z.number().min(0, "El monto debe ser mayor o igual a 0"),
  description: z.string().optional(),
});

/**
 * @swagger
 * /api/payments/create-preference:
 *   post:
 *     summary: Crear preferencia de pago en Mercado Pago
 *     description: Crea una preferencia de pago en Mercado Pago para una cotización específica. Retorna el ID de preferencia y los enlaces de inicialización del checkout.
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
 *               - amount
 *             properties:
 *               quotationId:
 *                 type: string
 *                 description: ID de la cotización
 *                 example: "cm123456789"
 *               amount:
 *                 type: number
 *                 minimum: 0
 *                 description: Monto del pago
 *                 example: 250000.00
 *               description:
 *                 type: string
 *                 description: Descripción opcional del pago
 *                 example: "Pago cotización #001"
 *     responses:
 *       201:
 *         description: Preferencia de pago creada exitosamente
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
 *                     preferenceId:
 *                       type: string
 *                       example: "pref_abc123"
 *                     initPoint:
 *                       type: string
 *                       format: uri
 *                       example: "https://www.mercadopago.com.co/checkout/v1/redirect?pref_id=pref_abc123"
 *                     sandboxInitPoint:
 *                       type: string
 *                       format: uri
 *                       example: "https://sandbox.mercadopago.com.co/checkout/v1/redirect?pref_id=pref_abc123"
 *                 message:
 *                   type: string
 *                   example: "Preferencia de pago creada exitosamente"
 *       400:
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Usuario no encontrado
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

    // Obtener datos completos del usuario desde la base de datos
    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        companyName: true,
      },
    });

    if (!fullUser) {
      return NextResponse.json(
        {
          success: false,
          error: "Usuario no encontrado",
        },
        { status: 404 }
      );
    }

    // Validación del body
    const bodyResult = await validateBody(request, createPreferenceSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const { quotationId, amount, description } = bodyResult.data!;

    logger.info(
      { userId: user.id, quotationId, amount },
      "Creating payment preference for quotation"
    );

    // Crear preferencia de pago
    const preference = await mercadoPagoService.createPaymentPreference({
      items: [
        {
          id: quotationId,
          title: description || `Cotización ${quotationId}`,
          description: `Pago para cotización ${quotationId}`,
          quantity: 1,
          unit_price: amount,
          currency_id: "COP",
        },
      ],
      payer: {
        email: fullUser.email,
        name: fullUser.name?.split(" ")[0] || fullUser.companyName?.split(" ")[0] || "Cliente",
        surname:
          fullUser.name?.split(" ").slice(1).join(" ") ||
          fullUser.companyName?.split(" ").slice(1).join(" ") ||
          "",
      },
      // Para Payment Brick, NO necesitamos back_urls porque el Brick maneja el flujo internamente
      // Las back_urls solo son necesarias para Checkout Pro (redirección)
      // Comentamos back_urls para evitar el error de auto_return con Payment Brick
      // back_urls: {
      //   success: `${process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "http://localhost:3000"}/payment/success?quotation=${quotationId}`,
      //   failure: `${process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "http://localhost:3000"}/payment/failure?quotation=${quotationId}`,
      //   pending: `${process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "http://localhost:3000"}/payment/pending?quotation=${quotationId}`,
      // },
      notification_url: `${process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/webhooks/mercado-pago`,
      external_reference: quotationId,
      statement_descriptor: "Amaxoft",
    });

    logger.info(
      {
        preferenceId: preference.id,
        quotationId,
        userId: user.id,
      },
      "Payment preference created successfully"
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          preferenceId: preference.id,
          initPoint: preference.init_point,
          sandboxInitPoint: preference.sandbox_init_point,
        },
        message: "Preferencia de pago creada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creating payment preference");
    return handleApiError(error);
  }
}
