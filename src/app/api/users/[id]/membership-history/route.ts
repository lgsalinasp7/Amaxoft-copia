import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { membershipService } from "@/services/membershipService";

// Esquemas de validación
const userIdParamsSchema = z.object({
  id: z.string().min(1),
});

/**
 * @swagger
 * /api/users/{id}/membership-history:
 *   get:
 *     summary: Obtener historial de membresías de usuario
 *     description: Obtiene el historial de membresías de un usuario específico
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: Historial de membresías obtenido exitosamente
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
 *                         example: "MEM001"
 *                       membershipType:
 *                         type: string
 *                         example: "BASIC"
 *       400:
 *         description: Parámetros inválidos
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
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Autenticación
    const authResult = await withAuth(request, {
      requiredRoles: [
        "ADM1",
        "ADM2",
        "CEO1",
        "CEO2",
        "CEO3",
        "CEOM",
        "USST",
        "USPR",
        "USPL",
        "ASIN",
        "ASEX",
      ],
    });

    if (!authResult.success) {
      return authResult.response!;
    }

    // Obtener parámetros
    const resolvedParams = await params;

    // Validación de parámetros
    const paramsValidation = userIdParamsSchema.safeParse(resolvedParams);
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

    const { id } = paramsValidation.data;

    // Obtener historial real de membresías usando el servicio
    const membershipHistory = await membershipService.getUserMembershipHistory(id);

    return NextResponse.json({
      success: true,
      data: membershipHistory,
    });
  } catch (error) {
    console.error("Error en GET /api/users/[id]/membership-history:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
