import { NextRequest, NextResponse } from "next/server";
import { LocationService } from "@/services/locationService";
import { handleApiError } from "@/lib/error-handler";

/**
 * GET /api/locations/states?countryId=xxx
 * Obtener estados/departamentos por país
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

