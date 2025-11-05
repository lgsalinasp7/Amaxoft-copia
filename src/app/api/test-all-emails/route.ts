import { NextRequest, NextResponse } from 'next/server';
import { EmailService } from '@/services/emailService';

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
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, testTypes = ['all'] } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email es requerido' },
        { status: 400 }
      );
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Formato de email inválido' },
        { status: 400 }
      );
    }

    const results: { [key: string]: boolean } = {};
    const errors: { [key: string]: string } = {};

    // Datos de prueba
    const testUser = {
      id: 'test_user_123',
      name: 'Usuario de Prueba',
      email: email,
      customId: 'USR-TEST-001'
    };

    const testQuotation = {
      id: 'test_quotation_123',
      consecutiveNumber: 'COT-TEST-001',
      clientName: 'Cliente de Prueba',
      clientEmail: email,
      finalTotal: 1500000,
      status: 'OPEN',
      createdAt: new Date()
    };

    const testPin = '123456';

    // Probar email de confirmación
    if (testTypes.includes('all') || testTypes.includes('confirmation')) {
      try {
        const confirmationToken = 'test_confirmation_token_123';
        await EmailService.sendAccountConfirmation(testUser, confirmationToken);
        results.confirmation = true;
        console.log('✅ [TEST] Email de confirmación enviado');
      } catch (error) {
        results.confirmation = false;
        errors.confirmation = error instanceof Error ? error.message : 'Error desconocido';
        console.error('❌ [TEST] Error enviando email de confirmación:', error);
      }
    }

    // Probar email de cotización
    if (testTypes.includes('all') || testTypes.includes('quotation')) {
      try {
        await EmailService.sendQuotationCreated(testQuotation);
        results.quotation = true;
        console.log('✅ [TEST] Email de cotización enviado');
      } catch (error) {
        results.quotation = false;
        errors.quotation = error instanceof Error ? error.message : 'Error desconocido';
        console.error('❌ [TEST] Error enviando email de cotización:', error);
      }
    }

    // Probar email de PIN
    if (testTypes.includes('all') || testTypes.includes('pin')) {
      try {
        await EmailService.sendAuthorizationPin(testUser, testQuotation, testPin);
        results.pin = true;
        console.log('✅ [TEST] Email de PIN enviado');
      } catch (error) {
        results.pin = false;
        errors.pin = error instanceof Error ? error.message : 'Error desconocido';
        console.error('❌ [TEST] Error enviando email de PIN:', error);
      }
    }

    // Probar email de escalamiento
    if (testTypes.includes('all') || testTypes.includes('escalation')) {
      try {
        await EmailService.sendEscalationAlert(testQuotation, 'YELLOW');
        results.escalation = true;
        console.log('✅ [TEST] Email de escalamiento enviado');
      } catch (error) {
        results.escalation = false;
        errors.escalation = error instanceof Error ? error.message : 'Error desconocido';
        console.error('❌ [TEST] Error enviando email de escalamiento:', error);
      }
    }

    // Determinar si todos los emails fueron exitosos
    const allSuccessful = Object.values(results).every(result => result === true);
    const hasErrors = Object.keys(errors).length > 0;

    return NextResponse.json({
      success: allSuccessful,
      message: allSuccessful 
        ? 'Todos los emails de prueba enviados exitosamente' 
        : 'Algunos emails fallaron, revisa los detalles',
      data: {
        email: email,
        timestamp: new Date().toISOString(),
        results: results,
        errors: hasErrors ? errors : undefined
      }
    });

  } catch (error) {
    console.error('Error en POST /api/test-all-emails:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

