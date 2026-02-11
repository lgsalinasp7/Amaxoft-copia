import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { handleApiError } from "@/lib/error-handler";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { EmailService } from "@/services/emailService";
import { generateConfirmationToken } from "@/lib/jwt-utils";

const forgotPasswordSchema = z.object({
  email: z.string().email("Email inválido"),
});

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     summary: Solicitar recuperación de contraseña
 *     description: Envía un email con un enlace para recuperar la contraseña. Por seguridad, siempre retorna éxito independientemente de si el email existe o no.
 *     tags: [Autenticación]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "usuario@empresa.com"
 *     responses:
 *       200:
 *         description: Solicitud procesada exitosamente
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
 *                   example: "Si el email está registrado y tiene contraseña, recibirás un enlace para recuperar tu contraseña."
 *       400:
 *         description: Email inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       429:
 *         description: Demasiadas solicitudes (rate limit)
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function POST(request: NextRequest) {
  const requestId = request.headers.get("x-request-id") || "unknown";
  const requestLogger = logger.child({ requestId, action: "forgot-password" });

  try {
    requestLogger.info({}, "Password recovery process started");

    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.AUTH);
    if (!rateLimitResult.success) {
      requestLogger.warn({}, "Rate limit exceeded");
      return rateLimitResult.response!;
    }

    // Validar body
    const body = await request.json();
    const { email } = forgotPasswordSchema.parse(body);

    requestLogger.debug({ email }, "Password recovery requested");

    // Buscar usuario
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Por seguridad, siempre retornar éxito (no revelar si el email existe o no)
    // Pero solo enviar email si el usuario existe y tiene contraseña
    if (user && user.password) {
      // Generar token de recuperación (expira en 1 hora)
      const resetToken = generateConfirmationToken(user.id, user.email, "1h");

      // Enviar email de recuperación
      try {
        await EmailService.sendPasswordReset(
          {
            id: user.id,
            name: user.name || "Usuario",
            email: user.email,
            customId: user.customId,
          },
          resetToken
        );

        requestLogger.info({ userId: user.id, email: user.email }, "Password reset email sent");
      } catch (emailError) {
        requestLogger.error(
          {
            userId: user.id,
            email: user.email,
            error: emailError instanceof Error ? emailError.message : String(emailError),
          },
          "Error sending password reset email"
        );
        // No fallar el proceso, solo loguear el error
      }
    } else {
      // Usuario no existe o no tiene contraseña (Google OAuth)
      requestLogger.debug(
        { email, userExists: !!user, hasPassword: !!user?.password },
        "User not found or has no password"
      );
    }

    // Siempre retornar éxito por seguridad
    return NextResponse.json(
      {
        success: true,
        message:
          "Si el email está registrado y tiene contraseña, recibirás un enlace para recuperar tu contraseña.",
      },
      { status: 200 }
    );
  } catch (error) {
    requestLogger.error(
      {
        error: error instanceof Error ? error.message : String(error),
      },
      "Password recovery failed"
    );

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Email inválido", details: error.issues },
        { status: 400 }
      );
    }

    return handleApiError(error);
  }
}
