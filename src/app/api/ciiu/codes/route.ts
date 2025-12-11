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
 *     summary: Obtener códigos CIIU
 *     description: Retorna códigos CIIU filtrados por sección o búsqueda
 *     tags: [CIIU]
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
 *         description: Lista de códigos CIIU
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
      return NextResponse.json(
        {
          success: false,
          error: "Debe proporcionar sectionId o search",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data: codes });
  } catch (error) {
    return handleApiError(error);
  }
}

