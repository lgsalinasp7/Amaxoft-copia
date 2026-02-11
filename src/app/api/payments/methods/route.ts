import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { handleApiError } from "@/lib/error-handler";
import { paymentService } from "@/services/paymentService";

/**
 * @swagger
 * /api/payments/methods:
 *   get:
 *     summary: Listar métodos de pago disponibles
 *     description: Obtiene la lista de métodos de pago disponibles en el sistema. Requiere autenticación con cualquier rol de usuario.
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de métodos de pago obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: "pm_credit_card"
 *                       name:
 *                         type: string
 *                         example: "Tarjeta de crédito"
 *                       provider:
 *                         type: string
 *                         example: "MERCADO_PAGO"
 *                       enabled:
 *                         type: boolean
 *                         example: true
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
// GET /api/payments/methods - Obtener métodos de pago disponibles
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

    // Obtener métodos de pago
    const paymentMethods = await paymentService.getPaymentMethods();

    return NextResponse.json({
      success: true,
      data: paymentMethods,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
