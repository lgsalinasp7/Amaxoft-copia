import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAuth } from '@/middleware/auth';
import { membershipService } from '@/services/membershipService';

// Esquemas de validación
const userIdParamsSchema = z.object({
  id: z.string().min(1)
});

const changeMembershipSchema = z.object({
  membershipId: z.string().min(1),
  authorizedBy: z.string().optional(),
  changeReason: z.string().optional()
});

/**
 * @swagger
 * /api/users/{id}/change-membership:
 *   post:
 *     summary: Cambiar membresía de usuario
 *     description: Cambia la membresía de un usuario específico
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - membershipId
 *             properties:
 *               membershipId:
 *                 type: string
 *                 example: "MEM002"
 *     responses:
 *       200:
 *         description: Membresía cambiada exitosamente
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
 *                   example: "Membresía cambiada exitosamente"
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
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Autenticación
    const authResult = await withAuth(request, {
      requiredRoles: ['ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM', 'USST', 'USPR', 'USPL']
    });
    
    if (!authResult.success) {
      return authResult.response!;
    }
    
    // Obtener parámetros
    const resolvedParams = await params;
    
    // Validación de parámetros
    const paramsValidation = userIdParamsSchema.safeParse(resolvedParams);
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
    const bodyValidation = changeMembershipSchema.safeParse(body);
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
    const { membershipId, authorizedBy, changeReason } = bodyValidation.data;
    
    // Usar el servicio de membresías para adquirir/cambiar
    const result = await membershipService.acquireMembership({
      userId: id,
      membershipId,
      authorizedBy,
      changeReason
    });
    
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Membresía cambiada exitosamente',
      data: result.membershipHistory
    });

  } catch (error) {
    console.error('Error en POST /api/users/[id]/change-membership:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error interno del servidor',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}