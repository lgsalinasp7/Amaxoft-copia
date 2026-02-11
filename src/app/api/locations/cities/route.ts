import { NextRequest, NextResponse } from "next/server";
import { LocationService } from "@/services/locationService";
import { handleApiError } from "@/lib/error-handler";

/**
 * @swagger
 * /api/locations/cities:
 *   get:
 *     summary: Listar ciudades por estado/departamento
 *     description: Obtiene las ciudades filtradas por el ID del estado o departamento
 *     tags: [Ubicaciones]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: stateId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del estado/departamento para filtrar ciudades
 *     responses:
 *       200:
 *         description: Lista de ciudades obtenida exitosamente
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
 *                       stateId:
 *                         type: string
 *       400:
 *         description: Falta el parámetro stateId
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
    const stateId = searchParams.get("stateId");

    if (!stateId) {
      return NextResponse.json(
        {
          success: false,
          error: "stateId es requerido",
        },
        { status: 400 }
      );
    }

    const cities = await LocationService.getCitiesByState(stateId);

    return NextResponse.json({
      success: true,
      data: cities,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
