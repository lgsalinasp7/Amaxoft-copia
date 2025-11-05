import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { invoiceService } from "@/services/invoiceService";

// GET /api/invoices/consecutive/next - Obtener próximo número consecutivo
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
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

    // Obtener próximo número consecutivo
    const consecutiveNumber = await invoiceService.getNextConsecutiveNumber();

    return NextResponse.json({
      success: true,
      data: {
        consecutiveNumber,
        invoiceNumber: `FE-${consecutiveNumber.toString().padStart(6, "0")}`,
      },
    });
  } catch (error) {
    console.error("Error en GET /api/invoices/consecutive/next:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
