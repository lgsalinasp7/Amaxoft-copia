import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Cerrar sesión
 *     description: Cierra la sesión del usuario actual
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout exitoso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Sesión cerrada exitosamente"
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.AUTH);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Limpiar cookie HttpOnly
    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = [
      `accessToken=`,
      `Path=/`,
      `Max-Age=0`, // Expirar inmediatamente
      `HttpOnly`,
      `SameSite=Strict`,
      isProduction ? `Secure` : "",
    ]
      .filter(Boolean)
      .join("; ");

    const response = NextResponse.json({
      success: true,
      message: "Sesión cerrada exitosamente",
    });

    // Establecer cookie vacía para limpiarla
    response.headers.set("Set-Cookie", cookieOptions);

    return response;
  } catch (error) {
    console.error("Error en POST /api/auth/logout:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
