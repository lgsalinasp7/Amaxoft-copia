import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAuth } from '@/middleware/auth';
import { withRateLimit, RateLimitMiddleware } from '@/middleware/rate-limit';
import { logDataChange } from '@/middleware/audit';
import { advisorService } from '@/services/advisorService';
import { AdvisorType } from '@prisma/client';

// Esquemas de validación
const advisorIdParamsSchema = z.object({
  id: z.string().min(1)
});

const updateAdvisorSchema = z.object({
  advisorType: z.nativeEnum(AdvisorType).optional(),
  specialization: z.array(z.string()).optional(),
  region: z.string().optional(),
  territory: z.array(z.string()).optional(),
  commissionRate: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
  isActive: z.boolean().optional()
});

/**
 * @swagger
 * /api/advisors/{id}:
 *   get:
 *     summary: Obtener asesor por ID
 *     description: Obtiene un asesor específico por su ID
 *     tags: [Asesores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del asesor
 *     responses:
 *       200:
 *         description: Asesor obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Advisor'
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
 *         description: Asesor no encontrado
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
      requiredRoles: ['ASIN', 'ASEX', 'ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM'],
      allowSelfAccess: true
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Obtener parámetros
    const resolvedParams = await params;
    
    // Validación de parámetros
    const paramsValidation = advisorIdParamsSchema.safeParse(resolvedParams);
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
    
    // Obtener asesor usando el servicio
    const advisor = await advisorService.getAdvisorById(id);
    
    if (!advisor) {
      return NextResponse.json(
        { success: false, error: 'Asesor no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: advisor
    });

  } catch (error) {
    console.error('Error en GET /api/advisors/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/advisors/{id}:
 *   put:
 *     summary: Actualizar asesor
 *     description: Actualiza un asesor existente por su ID
 *     tags: [Asesores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del asesor
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               advisorType:
 *                 type: string
 *                 enum: [INTERNAL, EXTERNAL]
 *                 description: Tipo de asesor
 *               specialization:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Especializaciones del asesor
 *               region:
 *                 type: string
 *                 description: Región del asesor
 *               territory:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Territorio del asesor
 *               commissionRate:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 100
 *                 description: Tasa de comisión
 *               notes:
 *                 type: string
 *                 description: Notas adicionales
 *               isActive:
 *                 type: boolean
 *                 description: Estado activo del asesor
 *     responses:
 *       200:
 *         description: Asesor actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Advisor'
 *                 message:
 *                   type: string
 *                   example: Asesor actualizado exitosamente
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
 *         description: Asesor no encontrado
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
    const paramsValidation = advisorIdParamsSchema.safeParse(resolvedParams);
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
    const bodyValidation = updateAdvisorSchema.safeParse(body);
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
    
    // Obtener asesor actual para auditoría
    const currentAdvisor = await advisorService.getAdvisorById(id);
    if (!currentAdvisor) {
      return NextResponse.json(
        { success: false, error: 'Asesor no encontrado' },
        { status: 404 }
      );
    }
    
    // Actualizar asesor usando el servicio
    const updatedAdvisor = await advisorService.updateAdvisor(id, updateData);

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      'Advisor',
      id,
      'UPDATE',
      currentAdvisor,
      updatedAdvisor
    );

    return NextResponse.json({
      success: true,
      data: updatedAdvisor,
      message: 'Asesor actualizado exitosamente'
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
    console.error('Error en PUT /api/advisors/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/advisors/{id}:
 *   delete:
 *     summary: Eliminar asesor (soft delete)
 *     description: Desactiva un asesor existente por su ID (soft delete)
 *     tags: [Asesores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del asesor
 *     responses:
 *       200:
 *         description: Asesor desactivado exitosamente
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
 *                   example: Asesor desactivado exitosamente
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
 *         description: Asesor no encontrado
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
    const paramsValidation = advisorIdParamsSchema.safeParse(resolvedParams);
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
    
    // Obtener asesor actual para auditoría
    const currentAdvisor = await advisorService.getAdvisorById(id);
    if (!currentAdvisor) {
      return NextResponse.json(
        { success: false, error: 'Asesor no encontrado' },
        { status: 404 }
      );
    }

    // Eliminar asesor (soft delete)
    await advisorService.deleteAdvisor(id);

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      'Advisor',
      id,
      'DELETE',
      currentAdvisor,
      { isActive: false, deletedAt: new Date().toISOString() }
    );

    return NextResponse.json({
      success: true,
      message: 'Asesor desactivado exitosamente'
    });

  } catch (error) {
    console.error('Error en DELETE /api/advisors/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
