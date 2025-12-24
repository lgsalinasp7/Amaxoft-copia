import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { EmailService } from "@/services/emailService";

/**
 * @swagger
 * /api/test-email:
 *   post:
 *     summary: Probar sistema de emails
 *     description: Envía un email de prueba para verificar la configuración de Resend
 *     tags: [Testing]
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
 *                 example: "test@example.com"
 *     responses:
 *       200:
 *         description: Email de prueba enviado exitosamente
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
 *                   example: "Email de prueba enviado exitosamente"
 *       400:
 *         description: Email no proporcionado
 *       500:
 *         description: Error enviando email
 */
export async function POST(request: NextRequest) {
  // Protección: Solo disponible en desarrollo
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { success: false, error: "Este endpoint no está disponible en producción" },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ success: false, error: "Email es requerido" }, { status: 400 });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: "Formato de email inválido" },
        { status: 400 }
      );
    }

    // Enviar email de prueba con logging detallado
    logger.info({ email }, "Attempting to send test email");

    const result = await EmailService.sendTestEmail(email);

    if (result) {
      logger.info({ email }, "Test email sent successfully");
      return NextResponse.json({
        success: true,
        message: "Email de prueba enviado exitosamente",
        data: {
          email: email,
          timestamp: new Date().toISOString(),
        },
      });
    } else {
      logger.error({ email }, "Failed to send test email - EmailService returned false");
      return NextResponse.json(
        {
          success: false,
          error: "Error enviando email de prueba",
          details:
            "El servicio de email retornó false. Revisa los logs del servidor para más detalles.",
        },
        { status: 500 }
      );
    }
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error in test-email endpoint"
    );
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
