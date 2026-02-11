import { NextRequest, NextResponse } from "next/server";
import { vercelConfig } from "@/lib/vercel-config";
import { logger } from "@/lib/logger";

/**
 * @swagger
 * /api/docs:
 *   get:
 *     summary: Hub central de documentación
 *     description: Lista todos los endpoints de documentación disponibles
 *     tags: [Documentacion]
 *     security: []
 *     responses:
 *       200:
 *         description: Información del hub de documentación
 */
export async function GET(request: NextRequest) {
  try {
    const baseUrl = vercelConfig.getBaseUrl();
    const origin = request.headers.get("origin");

    const docsHub = {
      title: "AMAXOFT API - Documentation Hub",
      version: "1.0.0",
      description: "Centro de documentación de la API AMAXOFT",
      baseUrl,
      timestamp: new Date().toISOString(),
      documentation: {
        swagger_ui: {
          title: "Swagger UI - Documentación Interactiva (RECOMENDADO)",
          description: "Interfaz interactiva para explorar y probar todos los endpoints",
          url: `${baseUrl}/swagger`,
          format: "text/html",
          status: "Activo",
        },
        swagger_json: {
          title: "OpenAPI JSON Specification",
          description: "Especificación OpenAPI 3.0 en formato JSON",
          url: `${baseUrl}/api/swagger.json`,
          format: "application/json",
          status: "Activo",
        },
      },
      usage: {
        development: "http://localhost:3000/swagger",
        production: `${baseUrl}/swagger`,
      },
      endpoints_summary: {
        total: "117+",
        categories: [
          "Autenticacion",
          "Usuarios",
          "Cotizaciones",
          "Pagos",
          "Facturas Electronicas",
          "Membresias",
          "Productos",
          "Servicios",
          "Asesores",
          "Cuentas por Cobrar",
          "Codigos de Descuento",
          "Notificaciones",
          "Proyectos",
          "Gestion de Tenants",
          "Auth Tenants",
          "Tenant - Reservas, Ordenes, Proyectos, Staff, Eventos, Operaciones",
          "Admin - Roles, Metricas",
          "Ubicaciones, CIIU, Subidas, Pins",
        ],
      },
    };

    return NextResponse.json(docsHub, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        ...vercelConfig.swagger.getCorsHeaders(origin),
      },
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error generating docs hub"
    );
    return NextResponse.json(
      { success: false, error: "Error generando hub de documentación" },
      { status: 500 }
    );
  }
}
