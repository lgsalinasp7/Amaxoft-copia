import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/lib/middleware-modules/auth";
import { validateBody } from "@/lib/middleware-modules/validation";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { handleApiError } from "@/lib/error-handler";
import { PinService } from "@/services/pinService";
import { NotificationChannel } from "@prisma/client";

// Esquemas de validación
const sendPINSchema = z.object({
  userId: z.string().min(1),
  purpose: z.string().min(1),
  channel: z.nativeEnum(NotificationChannel),
});

/**
 * @swagger
 * /api/pins/send:
 *   post:
 *     summary: Enviar PIN de verificación
 *     description: Genera y envía un PIN de verificación al usuario por el canal especificado (SMS o EMAIL). Incluye rate limiting.
 *     tags: [Pins]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - purpose
 *               - channel
 *             properties:
 *               userId:
 *                 type: string
 *                 description: ID del usuario destinatario
 *               purpose:
 *                 type: string
 *                 description: Propósito del PIN (ej. verificación de cuenta)
 *               channel:
 *                 type: string
 *                 enum: [EMAIL, SMS, WHATSAPP, PUSH]
 *                 description: Canal de envío del PIN
 *     responses:
 *       200:
 *         description: PIN enviado exitosamente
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
 *                   example: PIN enviado exitosamente
 *       400:
 *         description: Datos inválidos o canal no soportado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       429:
 *         description: Demasiadas solicitudes (rate limit)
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
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.AUTH);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: [
        "USST",
        "USPR",
        "USPL",
        "ASIN",
        "ASEX",
        "ADM1",
        "ADM2",
        "CEO1",
        "CEO2",
        "CEO3",
        "CEOM",
      ],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Validación del body
    const bodyResult = await validateBody(request, sendPINSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const { userId, purpose, channel } = bodyResult.data!;

    // Obtener IP del cliente
    const ipAddress =
      request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "127.0.0.1";

    let result;
    switch (channel) {
      case NotificationChannel.EMAIL:
        result = await PinService.createPin(userId, userId);
        break;
      case NotificationChannel.SMS:
        result = await PinService.createPin(userId, userId);
        break;
      default:
        return NextResponse.json(
          { success: false, error: "Canal no soportado para envío de PIN" },
          { status: 400 }
        );
    }

    if (!result) {
      return NextResponse.json({ success: false, error: "Error creando PIN" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "PIN enviado exitosamente",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: error.issues,
        },
        { status: 400 }
      );
    }

    return handleApiError(error);
  }
}
