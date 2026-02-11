import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { CiiuService } from "@/services/ciiuService";
import { z } from "zod";

const querySchema = z.object({
  sectionId: z.string().min(1, "sectionId es requerido").optional(),
  search: z.string().optional(),
});

/**
 * @swagger
 * /api/ciiu/codes:
 *   get:
 *     summary: Listar códigos CIIU
 *     description: Retorna códigos CIIU filtrados por sección o búsqueda de texto. Si no se envían parámetros, retorna todos los códigos.
 *     tags: [CIIU]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: sectionId
 *         schema:
 *           type: string
 *         description: ID de la sección CIIU para filtrar
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Texto para buscar en código o nombre
 *     responses:
 *       200:
 *         description: Lista de códigos CIIU obtenida exitosamente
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
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = Object.fromEntries(searchParams.entries());

    const validation = querySchema.safeParse(query);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { sectionId, search } = validation.data;

    let codes;
    if (search) {
      codes = await CiiuService.searchCodes(search, sectionId);
    } else if (sectionId) {
      codes = await CiiuService.getCodesBySection(sectionId);
    } else {
      // Si no hay sectionId ni search, retornar TODOS los códigos CIIU
      codes = await CiiuService.getAllCodes();
    }

    return NextResponse.json({ success: true, data: codes });
  } catch (error) {
    return handleApiError(error);
  }
}
