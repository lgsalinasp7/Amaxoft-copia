import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { validateBody } from "@/middleware/validation";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { discountCodeService } from "@/services/discountCodeService";

// Esquemas de validación
const validateDiscountCodeSchema = z.object({
  code: z.string().min(1),
  subtotal: z.number().min(0),
});

/**
 * @swagger
 * /api/discount-codes/validate:
 *   post:
 *     summary: Validar código de descuento
 *     description: Valida un código de descuento y calcula el descuento aplicable
 *     tags: [Códigos de Descuento]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code, subtotal]
 *             properties:
 *               code:
 *                 type: string
 *                 description: Código de descuento a validar
 *                 example: "DESCUENTO10"
 *               subtotal:
 *                 type: number
 *                 description: Subtotal sobre el cual aplicar el descuento
 *                 example: 100000
 *     responses:
 *       200:
 *         description: Código validado exitosamente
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
 *                     isValid:
 *                       type: boolean
 *                       description: Si el código es válido
 *                     discountAmount:
 *                       type: number
 *                       description: Monto del descuento
 *                     finalAmount:
 *                       type: number
 *                       description: Monto final después del descuento
 *                     code:
 *                       $ref: '#/components/schemas/DiscountCode'
 *       400:
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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

    // Validación del body
    const bodyResult = await validateBody(request, validateDiscountCodeSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const { code, subtotal } = bodyResult.data!;

    // Validar código de descuento
    const validation = await discountCodeService.validateDiscountCode(code, subtotal);

    return NextResponse.json({
      success: true,
      data: validation,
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

    console.error("Error en POST /api/discount-codes/validate:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
