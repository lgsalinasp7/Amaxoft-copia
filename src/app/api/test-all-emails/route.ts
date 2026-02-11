import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { EmailService } from "@/services/emailService";

/**
 * @swagger
 * /api/test-all-emails:
 *   post:
 *     summary: Probar todos los tipos de emails del sistema
 *     description: Envía todos los tipos de emails implementados para verificar la configuración completa
 *     tags: [Testing]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: 'object'
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "test@example.com"
 *               testTypes:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: ["confirmation", "quotation", "pin", "escalation", "all"]
 *                 example: ["all"]
 *     responses:
 *       200:
 *         description: Emails de prueba enviados exitosamente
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
 *                   example: "Emails de prueba enviados exitosamente"
 *                 results:
 *                   type: object
 *                   properties:
 *                     confirmation:
 *                       type: boolean
 *                       example: true
 *                     quotation:
 *                       type: boolean
 *                       example: true
 *                     pin:
 *                       type: boolean
 *                       example: true
 *                     escalation:
 *                       type: boolean
 *                       example: true
 *       400:
 *         description: Email no proporcionado
 *       500:
 *         description: Error enviando emails
 *
 * @swagger
 * /api/test-all-emails:
 *   post:
 *     summary: Enviar emails de prueba a todos
 *     description: Envía correos electrónicos de prueba a una lista de destinatarios especificada en el body.
 *     tags: [Test]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - emails
 *             properties:
 *               emails:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: email
 *                 description: Lista de direcciones de correo de destino
 *     responses:
 *       200:
 *         description: Emails enviados exitosamente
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
  // Protección: Solo disponible en desarrollo
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { success: false, error: "Este endpoint no está disponible en producción" },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { email, testTypes = ["all"] } = body;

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

    const results: { [key: string]: boolean } = {};
    const errors: { [key: string]: string } = {};

    // Datos de prueba
    const testUser = {
      id: "test_user_123",
      name: "Usuario de Prueba",
      email: email,
      customId: "USR-TEST-001",
    };

    const testQuotation = {
      id: "test_quotation_123",
      consecutiveNumber: "COT-TEST-001",
      clientName: "Cliente de Prueba",
      clientEmail: email,
      finalTotal: 1500000,
      status: "OPEN",
      createdAt: new Date(),
    };

    const testPin = "123456";

    // Probar email de confirmación
    if (testTypes.includes("all") || testTypes.includes("confirmation")) {
      try {
        const confirmationToken = "test_confirmation_token_123";
        await EmailService.sendAccountConfirmation(testUser, confirmationToken);
        results.confirmation = true;
        logger.info(
          { email: testUser.email, type: "confirmation" },
          "Test: Confirmation email sent"
        );
      } catch (error) {
        results.confirmation = false;
        errors.confirmation = error instanceof Error ? error.message : "Error desconocido";
        logger.error(
          {
            email: testUser.email,
            type: "confirmation",
            error: error instanceof Error ? error.message : String(error),
          },
          "Test: Error sending confirmation email"
        );
      }
    }

    // Probar email de cotización
    if (testTypes.includes("all") || testTypes.includes("quotation")) {
      try {
        await EmailService.sendQuotationCreated(testQuotation);
        results.quotation = true;
        logger.info({ email: testUser.email, type: "quotation" }, "Test: Quotation email sent");
      } catch (error) {
        results.quotation = false;
        errors.quotation = error instanceof Error ? error.message : "Error desconocido";
        logger.error(
          {
            email: testUser.email,
            type: "quotation",
            error: error instanceof Error ? error.message : String(error),
          },
          "Test: Error sending quotation email"
        );
      }
    }

    // Probar email de PIN
    if (testTypes.includes("all") || testTypes.includes("pin")) {
      try {
        await EmailService.sendAuthorizationPin(testUser, testQuotation, testPin);
        results.pin = true;
        logger.info({ email: testUser.email, type: "pin" }, "Test: PIN email sent");
      } catch (error) {
        results.pin = false;
        errors.pin = error instanceof Error ? error.message : "Error desconocido";
        logger.error(
          {
            email: testUser.email,
            type: "pin",
            error: error instanceof Error ? error.message : String(error),
          },
          "Test: Error sending PIN email"
        );
      }
    }

    // Probar email de escalamiento
    if (testTypes.includes("all") || testTypes.includes("escalation")) {
      try {
        await EmailService.sendEscalationAlert(testQuotation, "YELLOW");
        results.escalation = true;
        logger.info({ email: testUser.email, type: "escalation" }, "Test: Escalation email sent");
      } catch (error) {
        results.escalation = false;
        errors.escalation = error instanceof Error ? error.message : "Error desconocido";
        logger.error(
          {
            email: testUser.email,
            type: "escalation",
            error: error instanceof Error ? error.message : String(error),
          },
          "Test: Error sending escalation email"
        );
      }
    }

    // Determinar si todos los emails fueron exitosos
    const allSuccessful = Object.values(results).every((result) => result === true);
    const hasErrors = Object.keys(errors).length > 0;

    return NextResponse.json({
      success: allSuccessful,
      message: allSuccessful
        ? "Todos los emails de prueba enviados exitosamente"
        : "Algunos emails fallaron, revisa los detalles",
      data: {
        email: email,
        timestamp: new Date().toISOString(),
        results: results,
        errors: hasErrors ? errors : undefined,
      },
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error in test-all-emails endpoint"
    );
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
