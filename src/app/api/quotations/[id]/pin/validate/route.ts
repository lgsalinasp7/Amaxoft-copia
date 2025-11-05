import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { z } from "zod";
import { PinService } from "@/services/pinService";

const quotationIdParamsSchema = z.object({
  id: z.string().min(1),
});

const validatePinSchema = z.object({
  pin: z
    .string()
    .length(6, "El PIN debe tener exactamente 6 dígitos")
    .regex(/^\d{6}$/, "El PIN debe contener solo números"),
});

/**
 * @swagger
 * /api/quotations/{id}/pin/validate:
 *   post:
 *     summary: Validar PIN de autorización
 *     description: Valida un PIN de 6 dígitos para autorizar una cotización
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la cotización
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pin
 *             properties:
 *               pin:
 *                 type: string
 *                 pattern: '^[0-9]{6}$'
 *                 example: "123456"
 *                 description: PIN de 6 dígitos numéricos
 *     responses:
 *       200:
 *         description: PIN validado exitosamente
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
 *                     quotationId:
 *                       type: string
 *                       example: "quot_123"
 *                     isValid:
 *                       type: boolean
 *                       example: true
 *                     isExpired:
 *                       type: boolean
 *                       example: false
 *                     isBlocked:
 *                       type: boolean
 *                       example: false
 *                     attemptsRemaining:
 *                       type: integer
 *                       example: 2
 *                     message:
 *                       type: string
 *                       example: "PIN válido. Cotización autorizada"
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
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

    const user = authResult.context!.user;

    // Obtener parámetros
    const resolvedParams = await params;

    // Validación de parámetros
    const paramsValidation = quotationIdParamsSchema.safeParse(resolvedParams);
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: paramsValidation.error.issues,
        },
        { status: 400 }
      );
    }

    const { id: quotationId } = paramsValidation.data;

    // Validación del body
    const body = await request.json();
    const bodyValidation = validatePinSchema.safeParse(body);
    if (!bodyValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: bodyValidation.error.issues,
        },
        { status: 400 }
      );
    }

    const { pin } = bodyValidation.data;

    // Validar PIN
    const result = await PinService.validatePin(quotationId, pin);

    return NextResponse.json({
      success: true,
      data: {
        quotationId,
        isValid: result.isValid,
        isExpired: result.isExpired,
        isBlocked: result.isBlocked,
        attemptsRemaining: result.attemptsRemaining,
        message: result.message,
      },
    });
  } catch (error) {
    console.error("Error en POST /api/quotations/[id]/pin/validate:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
