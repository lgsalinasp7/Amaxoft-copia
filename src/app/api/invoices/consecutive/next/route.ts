import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { handleApiError } from "@/lib/error-handler";
import { invoiceService } from "@/services/invoiceService";

/**
 * @swagger
 * /api/invoices/consecutive/next:
 *   get:
 *     summary: Obtener próximo número consecutivo de factura
 *     description: Retorna el próximo número consecutivo disponible para facturación electrónica. Solo accesible por administradores y CEOs.
 *     tags: [Facturas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Número consecutivo obtenido exitosamente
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
 *                     consecutiveNumber:
 *                       type: integer
 *                       description: Número consecutivo numérico
 *                     invoiceNumber:
 *                       type: string
 *                       description: Número de factura formateado
 *                       example: "FE-000001"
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
    return handleApiError(error);
  }
}
