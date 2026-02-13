import { NextRequest, NextResponse } from "next/server";
import { swaggerSpec } from "@/lib/swagger";
import { vercelConfig } from "@/lib/vercel-config";
import { logger } from "@/lib/logger";
import { AuthService } from "@/lib/auth";
import fs from "fs";
import path from "path";

// GET /api/swagger.json - Obtener especificación de Swagger
export async function GET(request: NextRequest) {
  // Verificar sesión en el servidor
  const session = await AuthService.getSession();
  const adminRoles = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];
  const isAdmin = session?.user && adminRoles.includes((session.user as any).role || "");

  if (!isAdmin) {
    return NextResponse.json(
      { success: false, error: "No autorizado" },
      { status: 401 }
    );
  }

  const origin = request.headers.get("origin");

  const headers = {
    "Content-Type": "application/json",
    ...vercelConfig.swagger.cache,
    ...vercelConfig.swagger.getCorsHeaders(origin),
  };

  try {
    // En producción, intentar servir el spec estático generado en build-time
    if (process.env.NODE_ENV === "production") {
      const staticSpecPath = path.join(process.cwd(), "public", "swagger-spec.json");
      if (fs.existsSync(staticSpecPath)) {
        const staticSpec = JSON.parse(fs.readFileSync(staticSpecPath, "utf-8"));
        logger.debug(
          { pathsCount: Object.keys(staticSpec.paths || {}).length },
          "Serving static Swagger spec (build-time generated)"
        );
        return NextResponse.json(staticSpec, { headers });
      }
    }

    // En desarrollo, usar swagger-jsdoc en runtime
    const pathsCount = Object.keys((swaggerSpec as any).paths || {}).length;
    logger.debug(
      {
        environment: vercelConfig.environment,
        baseUrl: vercelConfig.getBaseUrl(),
        pathsCount,
      },
      "Generating Swagger spec from JSDoc (runtime)"
    );

    return NextResponse.json(swaggerSpec, { headers });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error generating Swagger spec"
    );
    return NextResponse.json(
      { success: false, error: "Error generando documentación" },
      { status: 500, headers }
    );
  }
}
