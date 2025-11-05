import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAuth } from '@/middleware/auth';
import { membershipService } from '@/services/membershipService';

const acquireMembershipSchema = z.object({
  userId: z.string().min(1),
  membershipId: z.string().min(1)
});

/**
 * @swagger
 * /api/memberships/acquire:
 *   post:
 *     summary: Adquirir membresía
 *     description: Permite a un usuario adquirir su primera membresía o cambiar a una nueva
 *     tags: [Membresías]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - membershipId
 *             properties:
 *               userId:
 *                 type: string
 *                 description: ID del usuario
 *               membershipId:
 *                 type: string
 *                 description: ID de la membresía a adquirir
 *     responses:
 *       200:
 *         description: Membresía adquirida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *       400:
 *         description: Datos inválidos
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  try {
    // Autenticación (cualquier usuario autenticado puede adquirir membresía)
    const authResult = await withAuth(request);
    
    if (!authResult.success) {
      return authResult.response!;
    }
    
    // Validación del body
    const body = await request.json();
    const validation = acquireMembershipSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Datos de entrada inválidos',
          details: validation.error.issues
        },
        { status: 400 }
      );
    }
    
    const { userId, membershipId } = validation.data;
    
    // Verificar que el usuario autenticado es el mismo que está adquiriendo
    // o es un administrador
    if (authResult.context?.user) {
      const authenticatedUser = authResult.context.user;
      const isAdmin = ['ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM'].includes(authenticatedUser.role);
      const authUserId = authenticatedUser.id;
      
      if (userId !== authUserId && !isAdmin) {
        return NextResponse.json(
          {
            success: false,
            error: 'No tienes permisos para adquirir membresía para otro usuario'
          },
          { status: 403 }
        );
      }
    }
    
    // Usar el servicio de membresías
    const result = await membershipService.acquireMembership({
      userId,
      membershipId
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
      message: 'Membresía adquirida exitosamente',
      data: result.membershipHistory
    });

  } catch (error) {
    console.error('Error en POST /api/memberships/acquire:', error);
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

