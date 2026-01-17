/**
 * API Routes: Evidencias de Reserva
 *
 * GET /api/tenant/[slug]/reservas/[id]/evidencias - Listar evidencias
 * POST /api/tenant/[slug]/reservas/[id]/evidencias - Crear evidencia
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { createEvidenciaSchema } from "@/lib/validations/reservas.schemas";

// GET - Listar evidencias de una reserva
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await params;

    logger.info({ slug, reservaId: id }, "Listando evidencias de reserva");

    // TODO: Obtener prisma client del tenant y listar evidencias
    // const tenantPrisma = await getTenantPrisma(slug);
    // const reservaService = new ReservaService(...);
    // const evidencias = await reservaService.obtenerEvidencias(id);

    // Mock response for now
    return NextResponse.json({
      success: true,
      data: [],
    });
  } catch (error) {
    logger.error({ error }, "Error listando evidencias");
    return handleApiError(error);
  }
}

// POST - Crear evidencia
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await params;
    const body = await request.json();

    // Validar datos (asegurar que reservaId coincida)
    const data = createEvidenciaSchema.parse({
      ...body,
      reservaId: id,
    });

    logger.info({ slug, data }, "Creando evidencia");

    // TODO: Obtener prisma client del tenant y crear evidencia
    // const tenantPrisma = await getTenantPrisma(slug);
    // const reservaService = new ReservaService(...);
    // const evidencia = await reservaService.agregarEvidencia(data);

    // Mock response for now
    return NextResponse.json(
      {
        success: true,
        data: {
          id: "mock-evidencia-id",
          ...data,
          createdAt: new Date(),
        },
        message: "Evidencia agregada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creando evidencia");
    return handleApiError(error);
  }
}
