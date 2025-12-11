import { NextRequest, NextResponse } from "next/server";
import { LocationService } from "@/services/locationService";
import { handleApiError } from "@/lib/error-handler";

/**
 * GET /api/locations/countries
 * Obtener todos los países activos
 */
export async function GET(request: NextRequest) {
  try {
    const countries = await LocationService.getCountries();

    return NextResponse.json({
      success: true,
      data: countries,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

