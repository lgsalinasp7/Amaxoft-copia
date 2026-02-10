import { NextRequest, NextResponse } from "next/server";
import { vercelConfig } from "@/lib/vercel-config";
import { logger } from "@/lib/logger";

/**
 * GET /api/docs
 * Hub central de documentación - lista todos los endpoints de swagger disponibles
 */
export async function GET(request: NextRequest) {
  try {
    const baseUrl = vercelConfig.getBaseUrl();
    const origin = request.headers.get("origin");

    const docsHub = {
      title: "AMAXOFT API - Documentation Hub",
      version: "1.0.0",
      description: "Centro de documentación para todos los endpoint de Swagger disponibles",
      baseUrl,
      timestamp: new Date().toISOString(),
      documentation: {
        swagger_vercel: {
          title: "Swagger - Optimizado para Vercel (RECOMENDADO)",
          description: "Especificación OpenAPI optimizada para Vercel con todos los endpoints",
          url: `${baseUrl}/api/swagger-vercel`,
          format: "application/json",
          status: "✓ Activo",
        },
        swagger_ui: {
          title: "Swagger UI - Interactive Documentation",
          description: "Interfaz interactiva para explorar y probar los endpoints",
          url: `${baseUrl}/swagger-test`,
          format: "text/html",
          status: "✓ Activo",
        },
        swagger_json_compat: {
          title: "Swagger JSON - Legacy Compatibility",
          description:
            "Especificación Swagger en formato OpenAPI 3.0 (compatible con herramientas antiguas)",
          url: `${baseUrl}/api/swagger.json`,
          format: "application/json",
          status: "⚠️ Deprecated - Use /api/swagger-vercel instead",
        },
      },
      usage: {
        development: "http://localhost:3000/api/docs",
        production: `https://tu-dominio.vercel.app/api/docs`,
      },
      endpoints_summary: {
        total: "50+",
        categories: [
          "Authentication (auth)",
          "Users (users, profile)",
          "Projects (projects)",
          "Payments (payments, invoices)",
          "Quotations (quotations)",
          "Health Check (health)",
          "Tenants (admin only)",
        ],
      },
      cors_policy: {
        production: "Restricted to configured origins only",
        development: "Allow localhost and Vercel preview deployments",
        wildcards: "NOT ALLOWED - each origin must be explicitly configured",
      },
      notes: [
        "Recomendado usar /api/swagger-vercel para la documentación completa",
        "La interfaz interactiva en /swagger-test permite probar los endpoints en tiempo real",
        "Todos los endpoints requieren autenticación excepto /api/auth/login, /api/auth/register, /health",
      ],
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
