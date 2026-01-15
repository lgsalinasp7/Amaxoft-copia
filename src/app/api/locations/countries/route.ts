import { NextRequest, NextResponse } from "next/server";
import { LocationService } from "@/services/locationService";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";

/**
 * GET /api/locations/countries
 * Obtener todos los países activos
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
