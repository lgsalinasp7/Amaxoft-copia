import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/middleware/auth';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { TimerService } from '@/services/timerService';

const quotationIdParamsSchema = z.object({
  id: z.string().min(1)
});

const extendTimerSchema = z.object({
  reason: z.string().min(1, 'Razón requerida para extender el timer')
});

/**
 * @swagger
 * /api/quotations/{id}/extend-timer:
 *   post:
 *     summary: Extender timer de una cotización
 *     description: Extiende el timer de 24 horas de una cotización asignada por 24 horas adicionales
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la cotización
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 example: "Cliente solicitó tiempo adicional para revisar la propuesta"
 *     responses:
 *       200:
 *         description: Timer extendido exitosamente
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
 *                     quotationId:
 *                       type: string
 *                       example: "quot_123"
 *                     consecutiveNumber:
 *                       type: string
 *                       example: "COT-000001"
 *                     newExpirationTime:
 *                       type: string
 *                       format: date-time
 *                     extendedBy:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                           example: "Admin User"
 *                         customId:
 *                           type: string
 *                           example: "ADM1-000001"
 *                     reason:
 *                       type: string
 *                       example: "Cliente solicitó tiempo adicional"
 *                 message:
 *                   type: string
 *                   example: "Timer extendido exitosamente por 24 horas adicionales"
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permisos para extender timers
 *       404:
 *         description: Cotización no encontrada o no asignada
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ['ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM']
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    
    // Verificar que el usuario tenga permisos para extender timers
    const allowedRoles = ['ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM'];
    if (!allowedRoles.includes(user.role)) {
        return NextResponse.json(
          { success: false, error: 'No tienes permisos para extender timers' },
          { status: 403 }
        );
      }

      // Obtener parámetros
      const resolvedParams = await params;
      
      // Validación de parámetros
      const paramsValidation = quotationIdParamsSchema.safeParse(resolvedParams);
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

      const { id: quotationId } = paramsValidation.data;

      // Validación del body
      const body = await request.json();
      const bodyValidation = extendTimerSchema.safeParse(body);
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

      const { reason } = bodyValidation.data;

      // Verificar que la cotización existe y está asignada
      const quotation = await prisma.quotation.findUnique({
        where: { id: quotationId },
        include: {
          advisorQuotations: {
            where: {
              status: 'ASSIGNED'
            },
            include: {
              advisor: {
                include: {
                  user: {
                    select: {
                      name: true,
                      customId: true
                    }
                  }
                }
              }
            },
            orderBy: {
              assignedAt: 'desc'
            },
            take: 1
          }
        }
      });

      if (!quotation) {
        return NextResponse.json(
          { success: false, error: 'Cotización no encontrada' },
          { status: 404 }
        );
      }

      if (quotation.advisorQuotations.length === 0) {
        return NextResponse.json(
          { success: false, error: 'La cotización no está asignada' },
          { status: 404 }
        );
      }

      // Extender el timer
      await TimerService.extendTimer(quotationId, user.id, reason);

      // Obtener la nueva información del timer
      const updatedAssignment = await prisma.advisorQuotation.findFirst({
        where: {
          quotationId,
          status: 'ASSIGNED'
        },
        orderBy: {
          assignedAt: 'desc'
        }
      });

      if (!updatedAssignment) {
        return NextResponse.json(
          { success: false, error: 'Error obteniendo información actualizada del timer' },
          { status: 500 }
        );
      }

      console.log(`⏰ [TIMER EXTENDIDO] Cotización ${quotation.consecutiveNumber} extendida por ${user.customId}`);

      return NextResponse.json({
        success: true,
        data: {
          quotationId: quotation.id,
          consecutiveNumber: quotation.consecutiveNumber,
          newExpirationTime: updatedAssignment.timerExpiresAt,
          extendedBy: {
            name: user.customId,
            customId: user.customId
          },
          reason
        },
        message: 'Timer extendido exitosamente por 24 horas adicionales'
      });

  } catch (error) {
    console.error('Error en POST /api/quotations/[id]/extend-timer:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
