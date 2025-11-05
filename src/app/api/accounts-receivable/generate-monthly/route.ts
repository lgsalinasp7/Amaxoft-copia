import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { accountReceivableService } from "@/services/accountReceivableService";

// POST /api/accounts-receivable/generate-monthly - Generar CxC mensuales automáticamente
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.CRITICAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Generar CxC mensuales
    const result = await accountReceivableService.generateMonthlyCxC();

    return NextResponse.json({
      success: true,
      data: result,
      message: `Generación completada: ${result.created} CxC creadas, ${result.errors.length} errores`,
    });
  } catch (error) {
    console.error("Error en POST /api/accounts-receivable/generate-monthly:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
