import { NextRequest, NextResponse } from "next/server";
import { LocationService } from "@/services/locationService";
import { handleApiError } from "@/lib/error-handler";

/**
 * GET /api/locations/cities?stateId=xxx
 * Obtener ciudades por estado/departamento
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

