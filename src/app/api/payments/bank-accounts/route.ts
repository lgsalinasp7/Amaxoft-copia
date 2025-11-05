import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { paymentService } from "@/services/paymentService";

// GET /api/payments/bank-accounts - Obtener cuentas bancarias institucionales
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: [
        "USST",
        "USPR",
        "USPL",
        "ASIN",
        "ASEX",
        "ADM1",
        "ADM2",
        "CEO1",
        "CEO2",
        "CEO3",
        "CEOM",
      ],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Obtener cuentas bancarias
    const bankAccounts = await paymentService.getBankAccounts();

    return NextResponse.json({
      success: true,
      data: bankAccounts,
    });
  } catch (error) {
    console.error("Error en GET /api/payments/bank-accounts:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
