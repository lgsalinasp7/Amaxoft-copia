import { NextRequest, NextResponse } from "next/server";
import { LocationService } from "@/services/locationService";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";

/**
 * @swagger
 * /api/locations/countries:
 *   get:
 *     summary: Listar países
 *     description: Obtiene todos los países activos disponibles en el sistema
 *     tags: [Ubicaciones]
 *     security: []
 *     responses:
 *       200:
 *         description: Lista de países obtenida exitosamente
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
 *                       code:
 *                         type: string
 *                 warning:
 *                   type: string
 *                   description: Mensaje de advertencia si no hay países configurados
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function GET(request: NextRequest) {
  try {
    const countries = await LocationService.getCountries();

    // Verificar si no hay países (tabla vacía - probable falta de seed)
    if (countries.length === 0) {
      logger.warn(
        "No se encontraron países en la base de datos. " +
          "Posible falta de seed. Ejecutar: npm run db:seed o npm run db:seed:locations"
      );

      return NextResponse.json({
        success: true,
        data: [],
        warning: "No hay países configurados. Contacte al administrador.",
        _devHint: "Ejecutar: npm run db:seed o npm run db:seed:locations",
      });
    }

    return NextResponse.json({
      success: true,
      data: countries,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
