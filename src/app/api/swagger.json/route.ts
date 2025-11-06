import { NextRequest, NextResponse } from "next/server";
import { swaggerSpec } from "@/lib/swagger";
import { vercelConfig } from "@/lib/vercel-config";
import { logger } from "@/lib/logger";

// GET /api/swagger.json - Obtener especificación de Swagger
export async function GET(request: NextRequest) {
  try {
    const pathsCount = Object.keys((swaggerSpec as any).paths || {}).length;
    logger.debug(
      {
        environment: vercelConfig.environment,
        baseUrl: vercelConfig.getBaseUrl(),
        pathsCount,
      },
      "Generating Swagger spec from JSDoc"
    );

    // Si no hay paths, usar el manual como fallback
    if (pathsCount === 0) {
      logger.debug({}, "No paths found, using manual specification");

      // Importar dinámicamente el manual
      const { GET: getManualSpec } = await import("../swagger-manual/route");
      const manualResponse = await getManualSpec(request);
      const manualSpec = await manualResponse.json();

      logger.debug(
        { pathsCount: Object.keys(manualSpec.paths || {}).length },
        "Using manual specification"
      );
      return NextResponse.json(manualSpec, {
        headers: {
          "Content-Type": "application/json",
          ...vercelConfig.swagger.cache,
          ...vercelConfig.swagger.cors,
        },
      });
    }

    return NextResponse.json(swaggerSpec, {
      headers: {
        "Content-Type": "application/json",
        ...vercelConfig.swagger.cache,
        ...vercelConfig.swagger.cors,
      },
    });
  } catch (error) {
    logger.error(
      {
        error: error instanceof Error ? error.message : String(error),
      },
      "Error generating Swagger spec"
    );

    // Fallback a manual en caso de error
    try {
      logger.debug({}, "JSDoc error, using manual specification as fallback");
      const { GET: getManualSpec } = await import("../swagger-manual/route");
      const manualResponse = await getManualSpec(request);
      const manualSpec = await manualResponse.json();

      return NextResponse.json(manualSpec, {
        headers: {
          "Content-Type": "application/json",
          ...vercelConfig.swagger.cache,
          ...vercelConfig.swagger.cors,
        },
      });
    } catch (fallbackError) {
      logger.error(
        {
          error: fallbackError instanceof Error ? fallbackError.message : String(fallbackError),
        },
        "Error in manual fallback"
      );
      return NextResponse.json(
        { success: false, error: "Error generando documentación" },
        {
          status: 500,
          headers: {
            "Content-Type": "application/json",
            ...vercelConfig.swagger.cache,
            ...vercelConfig.swagger.cors,
          },
        }
      );
    }
  }
}
