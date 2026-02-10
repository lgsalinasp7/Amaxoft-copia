import { NextRequest, NextResponse } from "next/server";
import { swaggerSpec } from "@/lib/swagger";
import { vercelConfig } from "@/lib/vercel-config";
import { logger } from "@/lib/logger";

// GET /api/swagger.json - Obtener especificación de Swagger
export async function GET(request: NextRequest) {
  const origin = request.headers.get("origin");
  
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

    // Si no hay paths, usar swagger-vercel como fallback
    if (pathsCount === 0) {
      logger.debug({}, "No paths found, using swagger-vercel specification");

      // Importar dinámicamente swagger-vercel
      const { GET: getVercelSpec } = await import("../swagger-vercel/route");
      const vercelResponse = await getVercelSpec(request);
      const vercelSpec = await vercelResponse.json();

      logger.debug(
        { pathsCount: Object.keys(vercelSpec.paths || {}).length },
        "Using swagger-vercel specification"
      );
      return NextResponse.json(vercelSpec, {
        headers: {
          "Content-Type": "application/json",
          ...vercelConfig.swagger.cache,
          ...vercelConfig.swagger.getCorsHeaders(origin),
        },
      });
    }

    return NextResponse.json(swaggerSpec, {
      headers: {
        "Content-Type": "application/json",
        ...vercelConfig.swagger.cache,
        ...vercelConfig.swagger.getCorsHeaders(origin),
      },
    });
  } catch (error) {
    logger.error(
      {
        error: error instanceof Error ? error.message : String(error),
      },
      "Error generating Swagger spec"
    );

    // Fallback a swagger-vercel en caso de error
    try {
      logger.debug({}, "JSDoc error, using swagger-vercel specification as fallback");
      const { GET: getVercelSpec } = await import("../swagger-vercel/route");
      const vercelResponse = await getVercelSpec(request);
      const vercelSpec = await vercelResponse.json();

      return NextResponse.json(vercelSpec, {
        headers: {
          "Content-Type": "application/json",
          ...vercelConfig.swagger.cache,
          ...vercelConfig.swagger.getCorsHeaders(origin),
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
            ...vercelConfig.swagger.getCorsHeaders(origin),
          },
        }
      );
    }
  }
}
