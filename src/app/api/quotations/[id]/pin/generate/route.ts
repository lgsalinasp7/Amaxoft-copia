import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/middleware/auth';
import { z } from 'zod';
import { PinService } from '@/services/pinService';

const quotationIdParamsSchema = z.object({
  id: z.string().min(1)
});

/**
 * @swagger
 * /api/quotations/{id}/pin/generate:
 *   post:
 *     summary: Generar PIN de autorización
 *     description: Genera un PIN de 6 dígitos para autorizar una cotización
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
 *     responses:
 *       200:
 *         description: PIN generado exitosamente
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
 *                     pin:
 *                       type: string
 *                       example: "123456"
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *                     expiresInMinutes:
 *                       type: integer
 *                       example: 15
 *                     maxAttempts:
 *                       type: integer
 *                       example: 3
 *                 message:
 *                   type: string
 *                   example: "PIN generado exitosamente. Válido por 15 minutos"
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permisos para generar PINs
 *       404:
 *         description: Cotización no encontrada
 *       409:
 *         description: La cotización no está en estado válido para generar PIN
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
    
    // Verificar que el usuario tenga permisos para generar PINs
    const allowedRoles = ['ASIN', 'ASEX', 'ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM'];
    if (!allowedRoles.includes(user.role)) {
        return NextResponse.json(
          { success: false, error: 'No tienes permisos para generar PINs' },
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

      // Generar PIN
      const pinData = await PinService.createPin(quotationId, user.id);

      // Calcular minutos restantes
      const now = new Date();
      const expiresInMinutes = Math.ceil((pinData.expiresAt.getTime() - now.getTime()) / (1000 * 60));

      return NextResponse.json({
        success: true,
        data: {
          quotationId: pinData.quotationId,
          pin: pinData.pin,
          expiresAt: pinData.expiresAt,
          expiresInMinutes,
          maxAttempts: pinData.maxAttempts
        },
        message: 'PIN generado exitosamente. Válido por 15 minutos'
      });

    } catch (error) {
      console.error('Error en POST /api/quotations/[id]/pin/generate:', error);
      
      if (error instanceof Error) {
        if (error.message === 'Cotización no encontrada') {
          return NextResponse.json(
            { success: false, error: error.message },
            { status: 404 }
          );
        }
        if (error.message === 'La cotización no está en estado válido para generar PIN') {
          return NextResponse.json(
            { success: false, error: error.message },
            { status: 409 }
          );
        }
      }

    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
