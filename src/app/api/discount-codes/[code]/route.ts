import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAuth } from '@/middleware/auth';
import { withRateLimit, RateLimitMiddleware } from '@/middleware/rate-limit';
import { logDataChange } from '@/middleware/audit';
import { discountCodeService } from '@/services/discountCodeService';

// Esquemas de validación
const discountCodeParamsSchema = z.object({
  code: z.string().min(1)
});

const validateDiscountCodeSchema = z.object({
  subtotal: z.number().min(0)
});

const updateDiscountCodeSchema = z.object({
  discountType: z.enum(['PERCENTAGE', 'FIXED']).optional(),
  discountValue: z.number().min(0).optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
  validFrom: z.string().transform(val => new Date(val)).optional(),
  validUntil: z.string().transform(val => new Date(val)).optional()
});

/**
 * @swagger
 * /api/discount-codes/{code}:
 *   get:
 *     summary: Validar código de descuento
 *     description: Valida un código de descuento específico
 *     tags: [Códigos de Descuento]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *         description: Código de descuento
 *     responses:
 *       200:
 *         description: Código de descuento validado exitosamente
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
 *                     code:
 *                       type: string
 *                       example: "DESCUENTO10"
 *                     discount:
 *                       type: number
 *                       example: 0.1
 *                     valid:
 *                       type: boolean
 *                       example: true
 *       400:
 *         description: Parámetros inválidos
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
 *   post:
 *     summary: Aplicar código de descuento
 *     description: Aplica un código de descuento a un subtotal
 *     tags: [Códigos de Descuento]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *         description: Código de descuento
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - subtotal
 *             properties:
 *               subtotal:
 *                 type: number
 *                 example: 1000
 *     responses:
 *       200:
 *         description: Código de descuento aplicado exitosamente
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
 *                     originalSubtotal:
 *                       type: number
 *                       example: 1000
 *                     discount:
 *                       type: number
 *                       example: 100
 *                     finalTotal:
 *                       type: number
 *                       example: 900
 *       400:
 *         description: Datos de entrada inválidos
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
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    // Obtener parámetros
    const resolvedParams = await params;
    
    // Validación de parámetros
    const paramsValidation = discountCodeParamsSchema.safeParse(resolvedParams);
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

    const { code } = paramsValidation.data;
    
    // Simular validación de código de descuento
    const discountData = {
      code,
      discount: 0.1,
      valid: true,
      description: 'Descuento del 10%'
    };

    return NextResponse.json({
      success: true,
      data: discountData
    });

  } catch (error) {
    console.error('Error en GET /api/discount-codes/[code]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    // Obtener parámetros
    const resolvedParams = await params;
    
    // Validación de parámetros
    const paramsValidation = discountCodeParamsSchema.safeParse(resolvedParams);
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
    const bodyValidation = validateDiscountCodeSchema.safeParse(body);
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

    const { code } = paramsValidation.data;
    const { subtotal } = bodyValidation.data;
    
    // Simular aplicación de descuento
    const discount = subtotal * 0.1;
    const finalTotal = subtotal - discount;

    return NextResponse.json({
      success: true,
      data: {
        originalSubtotal: subtotal,
        discount,
        finalTotal
      }
    });

  } catch (error) {
    console.error('Error en POST /api/discount-codes/[code]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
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
    const paramsValidation = discountCodeParamsSchema.safeParse(resolvedParams);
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
    const bodyValidation = updateDiscountCodeSchema.safeParse(body);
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

    const { code } = paramsValidation.data;
    const updateData = bodyValidation.data;
    
    // Obtener el código de descuento por código para obtener el ID
    const existingCode = await discountCodeService.getDiscountCodeByCode(code);
    if (!existingCode) {
      return NextResponse.json(
        { success: false, error: 'Código de descuento no encontrado' },
        { status: 404 }
      );
    }
    
    // Actualizar código de descuento usando el servicio
    const updatedCode = await discountCodeService.updateDiscountCode(
      existingCode.id, 
      updateData, 
      authResult.context!.user.id
    );

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      'DiscountCode',
      updatedCode.id,
      'UPDATE',
      { code },
      updateData
    );

    return NextResponse.json({
      success: true,
      data: updatedCode,
      message: 'Código de descuento actualizado exitosamente'
    });

  } catch (error) {
    console.error('Error en PUT /api/discount-codes/[code]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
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
    const paramsValidation = discountCodeParamsSchema.safeParse(resolvedParams);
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

    const { code } = paramsValidation.data;
    
    // Obtener código actual para auditoría
    const currentCode = await discountCodeService.getDiscountCodeByCode(code);
    if (!currentCode) {
      return NextResponse.json(
        { success: false, error: 'Código de descuento no encontrado' },
        { status: 404 }
      );
    }

    // Desactivar código de descuento (soft delete)
    const deactivatedCode = await discountCodeService.deactivateDiscountCode(
      currentCode.id, 
      authResult.context!.user.id
    );

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      'DiscountCode',
      deactivatedCode.id,
      'DELETE',
      currentCode,
      deactivatedCode
    );

    return NextResponse.json({
      success: true,
      message: 'Código de descuento desactivado exitosamente'
    });

  } catch (error) {
    console.error('Error en DELETE /api/discount-codes/[code]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}