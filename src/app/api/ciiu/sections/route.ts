import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { CiiuService } from "@/services/ciiuService";
import { logger } from "@/lib/logger";

/**
 * @swagger
 * /api/ciiu/sections:
 *   get:
 *     summary: Obtener todas las secciones CIIU activas
 *     description: Retorna todas las secciones CIIU (A-U) que están activas
 *     tags: [CIIU]
 *     responses:
 *       200:
 *         description: Lista de secciones CIIU
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       code:
 *                         type: string
 *                       name:
 *                         type: string
 *                       nameEs:
 *                         type: string
 *                       isActive:
 *                         type: boolean
 */
export async function GET(request: NextRequest) {
  try {
    const sections = await CiiuService.getSections();
    return NextResponse.json({ success: true, data: sections });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error en /api/ciiu/sections"
    );
    return handleApiError(error);
  }
}
