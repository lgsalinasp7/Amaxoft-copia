import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { handleApiError } from "@/lib/error-handler";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { verifyConfirmationToken } from "@/lib/jwt-utils";
import bcrypt from "bcryptjs";

const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Token requerido"),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
    confirmPassword: z.string().min(1, "Confirma tu contraseña"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     summary: Restablecer contraseña
 *     description: Restablece la contraseña del usuario utilizando un token de recuperación enviado por email. El token expira en 1 hora.
 *     tags: [Autenticación]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *               - password
 *               - confirmPassword
 *             properties:
 *               token:
 *                 type: string
 *                 description: Token de recuperación recibido por email
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 description: Nueva contraseña (mínimo 8 caracteres)
 *                 example: "nuevaPassword123"
 *               confirmPassword:
 *                 type: string
 *                 description: Confirmación de la nueva contraseña (debe coincidir)
 *                 example: "nuevaPassword123"
 *     responses:
 *       200:
 *         description: Contraseña restablecida exitosamente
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
 *                   example: "Contraseña restablecida exitosamente. Ya puedes iniciar sesión con tu nueva contraseña."
 *       400:
 *         description: Token inválido/expirado o datos de entrada inválidos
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
  const requestLogger = logger.child({ requestId, action: "reset-password" });

  try {
    requestLogger.info({}, "Password reset process started");

    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.AUTH);
    if (!rateLimitResult.success) {
      requestLogger.warn({}, "Rate limit exceeded");
      return rateLimitResult.response!;
    }

    // Validar body
    const body = await request.json();
    const { token, password, confirmPassword } = resetPasswordSchema.parse(body);

    requestLogger.debug({}, "Password reset data validated");

    // Verificar y decodificar el token
    const decoded = verifyConfirmationToken(token);
    if (!decoded) {
      requestLogger.warn({}, "Invalid or expired reset token");
      return NextResponse.json(
        {
          success: false,
          error: "Token inválido o expirado. Por favor solicita un nuevo enlace de recuperación.",
          errorCode: "INVALID_TOKEN",
        },
        { status: 400 }
      );
    }

    const { userId, email } = decoded;

    // Buscar el usuario
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      requestLogger.warn({ userId, email }, "User not found");
      return NextResponse.json(
        {
          success: false,
          error: "Usuario no encontrado",
          errorCode: "USER_NOT_FOUND",
        },
        { status: 404 }
      );
    }

    // Verificar que el email coincida
    if (user.email !== email) {
      requestLogger.warn({ userId, email, userEmail: user.email }, "Email mismatch");
      return NextResponse.json(
        {
          success: false,
          error: "Token no válido para este usuario",
          errorCode: "INVALID_TOKEN",
        },
        { status: 400 }
      );
    }

    // Verificar que el usuario tenga contraseña (no es usuario de Google OAuth)
    if (!user.password) {
      requestLogger.warn({ userId, email }, "User has no password (Google OAuth)");
      return NextResponse.json(
        {
          success: false,
          error:
            "Este usuario fue creado con Google. Usa el botón 'Continuar con Google' para iniciar sesión.",
          errorCode: "OAUTH_USER",
        },
        { status: 400 }
      );
    }

    // Hash de la nueva contraseña
    const hashedPassword = await bcrypt.hash(password, 12);

    // Actualizar contraseña
    await prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
      },
    });

    requestLogger.info({ userId: user.id, email: user.email }, "Password reset successfully");

    return NextResponse.json(
      {
        success: true,
        message:
          "Contraseña restablecida exitosamente. Ya puedes iniciar sesión con tu nueva contraseña.",
      },
      { status: 200 }
    );
  } catch (error) {
    requestLogger.error(
      {
        error: error instanceof Error ? error.message : String(error),
      },
      "Password reset failed"
    );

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
