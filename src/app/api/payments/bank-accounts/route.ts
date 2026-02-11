import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { handleApiError } from "@/lib/error-handler";
import { paymentService } from "@/services/paymentService";

/**
 * @swagger
 * /api/payments/bank-accounts:
 *   get:
 *     summary: Listar cuentas bancarias institucionales
 *     description: Obtiene la lista de cuentas bancarias institucionales disponibles para pagos manuales (transferencias bancarias). Requiere autenticación.
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de cuentas bancarias obtenida exitosamente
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
 *                         example: "ba_001"
 *                       bankName:
 *                         type: string
 *                         example: "Bancolombia"
 *                       accountNumber:
 *                         type: string
 *                         example: "123-456789-00"
 *                       accountType:
 *                         type: string
 *                         example: "Ahorros"
 *                       accountHolder:
 *                         type: string
 *                         example: "Amaxoft S.A.S"
 *                       identificationType:
 *                         type: string
 *                         example: "NIT"
 *                       identificationNumber:
 *                         type: string
 *                         example: "900.123.456-7"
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
    return handleApiError(error);
  }
}
