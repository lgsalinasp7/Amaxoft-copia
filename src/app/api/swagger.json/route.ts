import { NextRequest, NextResponse } from "next/server";
import { swaggerSpec } from "@/lib/swagger";
import { vercelConfig } from "@/lib/vercel-config";

// GET /api/swagger.json - Obtener especificación de Swagger
export async function GET(request: NextRequest) {
  try {
    console.log("Generando Swagger spec desde archivos JSDoc...");
    console.log("Environment:", vercelConfig.environment);
    console.log("Base URL:", vercelConfig.getBaseUrl());
    console.log("Total de paths:", Object.keys((swaggerSpec as any).paths || {}).length);
    console.log("Paths:", Object.keys((swaggerSpec as any).paths || {}));

    // Si no hay paths, usar el manual como fallback
    if (Object.keys((swaggerSpec as any).paths || {}).length === 0) {
      console.log("No se encontraron paths, usando especificación manual...");

      // Importar dinámicamente el manual
      const { GET: getManualSpec } = await import("../swagger-manual/route");
      const manualResponse = await getManualSpec(request);
      const manualSpec = await manualResponse.json();

      console.log(
        "Usando especificación manual con",
        Object.keys(manualSpec.paths || {}).length,
        "paths"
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
    console.error("Error generando Swagger spec:", error);

    // Fallback a manual en caso de error
    try {
      console.log("Error en JSDoc, usando especificación manual como fallback...");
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
      console.error("Error en fallback manual:", fallbackError);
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
