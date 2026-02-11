import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";

/**
 * @swagger
 * /api/contract-plans:
 *   get:
 *     summary: Listar planes de contrato
 *     description: Lista todos los planes de contrato activos del sistema. Endpoint público para landing page.
 *     tags: [Planes de Contrato]
 *     security: []
 *     responses:
 *       200:
 *         description: Lista de planes de contrato obtenida exitosamente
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
 *                       name:
 *                         type: string
 *                       duration:
 *                         type: integer
 *                         description: Duración en meses
 *                       discount:
 *                         type: integer
 *                         description: Porcentaje de descuento
 *                       description:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function GET() {
  try {
    const contractPlans = await prisma.contractPlan.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        duration: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      data: contractPlans,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
