import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { TaxObligationService } from "@/services/taxObligationService";
import { z } from "zod";

const querySchema = z.object({
  search: z.string().optional(),
});

/**
 * @swagger
 * /api/tax-obligations:
 *   get:
 *     summary: Obtener códigos de obligaciones tributarias
 *     description: Retorna todos los códigos de obligaciones tributarias activos, opcionalmente filtrados por búsqueda
 *     tags: [Obligaciones Tributarias]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Texto para buscar en código o nombre
 *     responses:
 *       200:
 *         description: Lista de obligaciones tributarias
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

    const { search } = validation.data;

    let obligations;
    if (search) {
      obligations = await TaxObligationService.searchObligations(search);
    } else {
      obligations = await TaxObligationService.getObligations();
    }

    return NextResponse.json({ success: true, data: obligations });
  } catch (error) {
    return handleApiError(error);
  }
}

