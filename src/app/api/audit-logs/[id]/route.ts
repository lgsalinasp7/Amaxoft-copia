import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAuth } from '@/middleware/auth';
import { withRateLimit, RateLimitMiddleware } from '@/middleware/rate-limit';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Esquemas de validación
const auditLogIdParamsSchema = z.object({
  id: z.string().min(1)
});

/**
 * @swagger
 * /api/audit-logs/{id}:
 *   get:
 *     summary: Obtener log de auditoría por ID
 *     description: Obtiene un log de auditoría específico por su ID
 *     tags: [Auditoría]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del log de auditoría
 *     responses:
 *       200:
 *         description: Log de auditoría obtenido exitosamente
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
 *                     userId:
 *                       type: string
 *                     action:
 *                       type: string
 *                     entityType:
 *                       type: string
 *                     entityId:
 *                       type: string
 *                     oldValues:
 *                       type: object
 *                     newValues:
 *                       type: object
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *                     ipAddress:
 *                       type: string
 *                     userAgent:
 *                       type: string
 *                     notes:
 *                       type: string
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         customId:
 *                           type: string
 *                         email:
 *                           type: string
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
 *         description: Log de auditoría no encontrado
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
      requiredRoles: ['ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM']
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Obtener parámetros
    const resolvedParams = await params;
    
    // Validación de parámetros
    const paramsValidation = auditLogIdParamsSchema.safeParse(resolvedParams);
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
    
    // Obtener log de auditoría
    const auditLog = await prisma.auditLog.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true
          }
        }
      }
    });
    
    if (!auditLog) {
      return NextResponse.json(
        { success: false, error: 'Log de auditoría no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: auditLog
    });

  } catch (error) {
    console.error('Error en GET /api/audit-logs/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
