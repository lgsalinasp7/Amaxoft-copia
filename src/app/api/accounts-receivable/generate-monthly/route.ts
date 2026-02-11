import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { handleApiError } from "@/lib/error-handler";
import { accountReceivableService } from "@/services/accountReceivableService";

/**
 * @swagger
 * /api/accounts-receivable/generate-monthly:
 *   post:
 *     summary: Generar cuentas por cobrar mensuales
 *     description: Genera automáticamente las cuentas por cobrar (CxC) mensuales para todas las suscripciones activas. Solo accesible por administradores y CEOs.
 *     tags: [CxC]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Generación de CxC completada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     created:
 *                       type: integer
 *                       description: Cantidad de CxC creadas
 *                     errors:
 *                       type: array
 *                       items:
 *                         type: object
 *                       description: Lista de errores ocurridos durante la generación
 *                 message:
 *                   type: string
 *                   example: "Generación completada: 5 CxC creadas, 0 errores"
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       429:
 *         description: Demasiadas solicitudes (rate limit)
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
