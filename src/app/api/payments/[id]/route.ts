import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAuth } from '@/middleware/auth';
import { withRateLimit, RateLimitMiddleware } from '@/middleware/rate-limit';
import { logDataChange } from '@/middleware/audit';
import { paymentService } from '@/services/paymentService';
import { PaymentStatus, PaymentMethod } from '@prisma/client';

// Esquemas de validación
const paymentIdParamsSchema = z.object({
  id: z.string().min(1)
});

const updatePaymentSchema = z.object({
  status: z.nativeEnum(PaymentStatus).optional(),
  amount: z.number().min(0).optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).optional(),
  reference: z.string().optional(),
  notes: z.string().optional()
});

/**
 * @swagger
 * /api/payments/{id}:
 *   get:
 *     summary: Obtener pago por ID
 *     description: Obtiene un pago específico por su ID
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del pago
 *     responses:
 *       200:
 *         description: Pago obtenido exitosamente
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
 *                     id:
 *                       type: string
 *                       example: "PAY001"
 *                     status:
 *                       type: string
 *                       example: "PENDING"
 *                     amount:
 *                       type: number
 *                       example: 1000.00
 *       400:
 *         description: Parámetros inválidos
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
 *         description: Pago no encontrado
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
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ['USST', 'USPR', 'USPL', 'ASIN', 'ASEX', 'ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM'],
      allowSelfAccess: true
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Obtener parámetros
    const resolvedParams = await params;
    
    // Validación de parámetros
    const paramsValidation = paymentIdParamsSchema.safeParse(resolvedParams);
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Parámetros inválidos',
          details: paramsValidation.error.issues
        },
        { status: 400 }
      );
    }

    const { id } = paramsValidation.data;
    
    // Obtener pago usando el servicio
    const payment = await paymentService.getPaymentById(id);
    
    if (!payment) {
      return NextResponse.json(
        { success: false, error: 'Pago no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: payment
    });

  } catch (error) {
    console.error('Error en GET /api/payments/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/payments/{id}:
 *   put:
 *     summary: Actualizar pago
 *     description: Actualiza un pago existente por su ID
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del pago
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, COMPLETED, FAILED, REFUNDED]
 *                 description: Estado del pago
 *               amount:
 *                 type: number
 *                 minimum: 0
 *                 description: Monto del pago
 *               paymentMethod:
 *                 type: string
 *                 enum: [CASH, BANK_TRANSFER, CREDIT_CARD, DEBIT_CARD, DIGITAL_WALLET, CRYPTOCURRENCY]
 *                 description: Método de pago
 *               reference:
 *                 type: string
 *                 description: Referencia del pago
 *               notes:
 *                 type: string
 *                 description: Notas adicionales
 *     responses:
 *       200:
 *         description: Pago actualizado exitosamente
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
 *                     id:
 *                       type: string
 *                       example: "PAY001"
 *                     status:
 *                       type: string
 *                       example: "COMPLETED"
 *                 message:
 *                   type: string
 *                   example: Pago actualizado exitosamente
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
 *         description: Pago no encontrado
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
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.CRITICAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ['ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM']
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Obtener parámetros
    const resolvedParams = await params;
    
    // Validación de parámetros
    const paramsValidation = paymentIdParamsSchema.safeParse(resolvedParams);
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Parámetros inválidos',
          details: paramsValidation.error.issues
        },
        { status: 400 }
      );
    }

    // Validación del body
    const body = await request.json();
    const bodyValidation = updatePaymentSchema.safeParse(body);
    if (!bodyValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Datos de entrada inválidos',
          details: bodyValidation.error.issues
        },
        { status: 400 }
      );
    }

    const { id } = paramsValidation.data;
    const updateData = bodyValidation.data;
    
    // Obtener pago actual para auditoría
    const currentPayment = await paymentService.getPaymentById(id);
    if (!currentPayment) {
      return NextResponse.json(
        { success: false, error: 'Pago no encontrado' },
        { status: 404 }
      );
    }
    
    // Actualizar pago usando el servicio
    const updatedPayment = await paymentService.updatePayment(id, updateData, authResult.context!.user.id);

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      'Payment',
      id,
      'UPDATE',
      currentPayment,
      updatedPayment
    );

    return NextResponse.json({
      success: true,
      data: updatedPayment,
      message: 'Pago actualizado exitosamente'
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Datos de entrada inválidos',
          details: error.issues
        },
        { status: 400 }
      );
    }
    console.error('Error en PUT /api/payments/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/payments/{id}:
 *   delete:
 *     summary: Eliminar pago (soft delete)
 *     description: Desactiva un pago existente por su ID (soft delete)
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del pago
 *     responses:
 *       200:
 *         description: Pago desactivado exitosamente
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
 *                   example: Pago desactivado exitosamente
 *       400:
 *         description: Parámetros inválidos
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
 *         description: Pago no encontrado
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
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.CRITICAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ['ADM1', 'CEO1', 'CEO2', 'CEO3', 'CEOM']
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Obtener parámetros
    const resolvedParams = await params;
    
    // Validación de parámetros
    const paramsValidation = paymentIdParamsSchema.safeParse(resolvedParams);
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Parámetros inválidos',
          details: paramsValidation.error.issues
        },
        { status: 400 }
      );
    }

    const { id } = paramsValidation.data;
    
    // Obtener pago actual para auditoría
    const currentPayment = await paymentService.getPaymentById(id);
    if (!currentPayment) {
      return NextResponse.json(
        { success: false, error: 'Pago no encontrado' },
        { status: 404 }
      );
    }

    // Eliminar pago (soft delete)
    await paymentService.deletePayment(id, authResult.context!.user.id);

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      'Payment',
      id,
      'DELETE',
      currentPayment,
      { status: 'DELETED', deletedAt: new Date().toISOString() }
    );

    return NextResponse.json({
      success: true,
      message: 'Pago desactivado exitosamente'
    });

  } catch (error) {
    console.error('Error en DELETE /api/payments/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
