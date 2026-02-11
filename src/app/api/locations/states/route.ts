import { NextRequest, NextResponse } from "next/server";
import { LocationService } from "@/services/locationService";
import { handleApiError } from "@/lib/error-handler";

/**
 * @swagger
 * /api/locations/states:
 *   get:
 *     summary: Listar estados/departamentos por país
 *     description: Obtiene los estados o departamentos filtrados por el ID del país
 *     tags: [Ubicaciones]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: countryId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del país para filtrar estados
 *     responses:
 *       200:
 *         description: Lista de estados obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       countryId:
 *                         type: string
 *       400:
 *         description: Falta el parámetro countryId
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
    const { searchParams } = new URL(request.url);
    const countryId = searchParams.get("countryId");

    if (!countryId) {
      return NextResponse.json(
        {
          success: false,
          error: "countryId es requerido",
        },
        { status: 400 }
      );
    }

    const states = await LocationService.getStatesByCountry(countryId);

    return NextResponse.json({
      success: true,
      data: states,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
