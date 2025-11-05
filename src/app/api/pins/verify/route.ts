import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { validateBody } from "@/middleware/validation";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { PinService } from "@/services/pinService";

// Esquemas de validación
const verifyPINSchema = z.object({
  userId: z.string().min(1),
  code: z.string().length(6),
  purpose: z.string().min(1),
});

// POST /api/pins/verify - Verificar PIN
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.AUTH);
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

    // Validación del body
    const bodyResult = await validateBody(request, verifyPINSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const { userId, code, purpose } = bodyResult.data!;

    // Obtener IP del cliente
    const ipAddress =
      request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "127.0.0.1";

    // Verificar PIN
    const result = await PinService.validatePin(userId, code);

    if (!result.isValid) {
      return NextResponse.json({ success: false, error: result.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "PIN verificado exitosamente",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: error.issues,
        },
        { status: 400 }
      );
    }

    console.error("Error en POST /api/pins/verify:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
