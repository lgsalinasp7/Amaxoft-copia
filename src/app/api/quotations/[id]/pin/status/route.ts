import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { z } from "zod";
import { PinService } from "@/services/pinService";

const quotationIdParamsSchema = z.object({
  id: z.string().min(1),
});

/**
 * @swagger
 * /api/quotations/{id}/pin/status:
 *   get:
 *     summary: Obtener estado del PIN de una cotización
 *     description: Obtiene el estado actual del PIN de autorización de una cotización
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
 *     responses:
 *       200:
 *         description: Estado del PIN obtenido exitosamente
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
 *                     hasPin:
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
 *                       example: 3
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-10-21T15:30:00Z"
 *                     blockedUntil:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-10-21T16:00:00Z"
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

    // Obtener estado del PIN
    const pinStatus = await PinService.getPinStatus(quotationId);

    return NextResponse.json({
      success: true,
      data: {
        quotationId,
        ...pinStatus,
      },
    });
  } catch (error) {
    console.error("Error en GET /api/quotations/[id]/pin/status:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
