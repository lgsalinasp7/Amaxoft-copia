/**
 * API Routes: Novedades de Reserva
 *
 * GET /api/tenant/[slug]/reservas/[id]/novedades - Listar novedades
 * POST /api/tenant/[slug]/reservas/[id]/novedades - Crear novedad
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { createNovedadSchema } from "@/lib/validations/reservas.schemas";

// GET - Listar novedades de una reserva
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await params;

    logger.info({ slug, reservaId: id }, "Listando novedades de reserva");

    // TODO: Obtener prisma client del tenant y listar novedades
    // const tenantPrisma = await getTenantPrisma(slug);
    // const reservaService = new ReservaService(...);
    // const novedades = await reservaService.obtenerNovedades(id);

    // Mock response for now
    return NextResponse.json({
      success: true,
      data: [],
    });
  } catch (error) {
    logger.error({ error }, "Error listando novedades");
    return handleApiError(error);
  }
}

// POST - Crear novedad
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await params;
    const body = await request.json();

    // Validar datos (asegurar que reservaId coincida)
    const data = createNovedadSchema.parse({
      ...body,
      reservaId: id,
    });

    logger.info({ slug, data }, "Creando novedad");

    // TODO: Obtener usuario de sesión
    // const session = await getServerSession();
    // const usuarioId = session?.user?.id;

    // TODO: Obtener prisma client del tenant y crear novedad
    // const tenantPrisma = await getTenantPrisma(slug);
    // const reservaService = new ReservaService(...);
    // const novedad = await reservaService.agregarNovedad(data, usuarioId);

    // Mock response for now
    return NextResponse.json(
      {
        success: true,
        data: {
          id: "mock-novedad-id",
          ...data,
          cumplido: false,
          createdAt: new Date(),
        },
        message: "Novedad agregada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creando novedad");
    return handleApiError(error);
  }
}
