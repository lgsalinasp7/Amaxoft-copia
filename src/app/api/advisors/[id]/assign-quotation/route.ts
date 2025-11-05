import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// Esquemas de validación
const advisorIdParamsSchema = z.object({
  id: z.string().min(1),
});

const assignQuotationSchema = z.object({
  quotationId: z.string().min(1),
});

/**
 * @swagger
 * /api/advisors/{id}/assign-quotation:
 *   post:
 *     summary: Asignar cotización a asesor
 *     description: Asigna una cotización específica a un asesor
 *     tags: [Asesores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del asesor
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quotationId
 *             properties:
 *               quotationId:
 *                 type: string
 *                 example: "QUOT001"
 *     responses:
 *       201:
 *         description: Cotización asignada exitosamente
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
 *                       example: "ASSIGN001"
 *                     advisorId:
 *                       type: string
 *                       example: "ADV001"
 *                     quotationId:
 *                       type: string
 *                       example: "QUOT001"
 *                     status:
 *                       type: string
 *                       example: "ASSIGNED"
 *                 message:
 *                   type: string
 *                   example: "Cotización asignada exitosamente"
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
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Obtener parámetros
    const resolvedParams = await params;

    // Validación de parámetros
    const paramsValidation = advisorIdParamsSchema.safeParse(resolvedParams);
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: paramsValidation.error.issues,
        },
        { status: 400 }
      );
    }

    // Validación del body
    const body = await request.json();
    const bodyValidation = assignQuotationSchema.safeParse(body);
    if (!bodyValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: bodyValidation.error.issues,
        },
        { status: 400 }
      );
    }

    const { id: advisorId } = paramsValidation.data;
    const { quotationId } = bodyValidation.data;

    // Simular asignación de cotización
    const assignment = {
      id: `assign-${Date.now()}`,
      advisorId,
      quotationId,
      status: "ASSIGNED",
      assignedAt: new Date().toISOString(),
    };

    return NextResponse.json(
      {
        success: true,
        data: assignment,
        message: "Cotización asignada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en POST /api/advisors/[id]/assign-quotation:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
