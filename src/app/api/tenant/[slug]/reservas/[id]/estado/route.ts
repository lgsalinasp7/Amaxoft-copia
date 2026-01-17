/**
 * API Routes: Cambio de Estado de Reserva
 *
 * PATCH /api/tenant/[slug]/reservas/[id]/estado - Cambiar estado
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { updateEstadoReservaSchema } from "@/lib/validations/reservas.schemas";

// PATCH - Cambiar estado de reserva
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await params;
    const body = await request.json();

    // Validar datos
    const data = updateEstadoReservaSchema.parse(body);

    logger.info({ slug, id, data }, "Cambiando estado de reserva");

    // TODO: Obtener usuario de sesión
    // const session = await getServerSession();
    // const usuarioId = session?.user?.id;

    // TODO: Obtener prisma client del tenant y cambiar estado
    // const tenantPrisma = await getTenantPrisma(slug);
    // const reservaService = new ReservaService(...);
    // const reserva = await reservaService.cambiarEstado(id, data, usuarioId);

    // Mock response for now
    return NextResponse.json({
      success: true,
      data: {
        id,
        estado: data.estado,
        updatedAt: new Date(),
      },
      message: `Estado cambiado a ${data.estado}`,
    });
  } catch (error) {
    logger.error({ error }, "Error cambiando estado de reserva");
    return handleApiError(error);
  }
}
