import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/middleware/auth';
import { withRateLimit, RateLimitMiddleware } from '@/middleware/rate-limit';

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Obtener información del usuario actual
 *     description: Retorna la información de la sesión del usuario autenticado
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Información del usuario obtenida exitosamente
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
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: "user123"
 *                         email:
 *                           type: string
 *                           example: "usuario@empresa.com"
 *                         name:
 *                           type: string
 *                           example: "Juan Pérez"
 *                         role:
 *                           type: string
 *                           enum: [USST, USPR, USPL, ASIN, ASEX, ADM1, ADM2, CEO1, CEO2, CEO3, CEOM]
 *                           example: "USST"
 *                         customId:
 *                           type: string
 *                           example: "USR001"
 *                         currentMembershipId:
 *                           type: string
 *                           example: "MEM001"
 *                         companyName:
 *                           type: string
 *                           example: "Empresa S.A.S"
 *                         profilePhoto:
 *                           type: string
 *                           format: uri
 *                           example: "https://example.com/photo.jpg"
 *                         isActive:
 *                           type: boolean
 *                           example: true
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                           example: "2024-01-15T10:30:00Z"
 *       401:
 *         description: No autorizado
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
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación
    const authResult = await withAuth(request, {
      requiredRoles: ['USST', 'USPR', 'USPL', 'ASIN', 'ASEX', 'ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM']
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          customId: user.customId,
          currentMembershipId: user.currentMembershipId,
          companyName: user.companyName
        }
      }
    });

  } catch (error) {
    console.error('Error en GET /api/auth/me:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
