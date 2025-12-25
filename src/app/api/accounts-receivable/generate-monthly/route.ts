import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { handleApiError } from "@/lib/error-handler";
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
    return handleApiError(error);
  }
}
