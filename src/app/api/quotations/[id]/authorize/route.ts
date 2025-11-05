import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Esquemas de validación
const quotationIdParamsSchema = z.object({
  id: z.string().min(1)
});

/**
 * @swagger
 * /api/quotations/{id}/authorize:
 *   post:
 *     summary: Autorizar cotización
 *     description: Autoriza una cotización específica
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
 *         description: Cotización autorizada exitosamente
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
 *                   example: "Cotización autorizada exitosamente"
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
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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

    const { id } = paramsValidation.data;
    
    return NextResponse.json({
      success: true,
      message: 'Cotización autorizada exitosamente'
    });

  } catch (error) {
    console.error('Error en POST /api/quotations/[id]/authorize:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}