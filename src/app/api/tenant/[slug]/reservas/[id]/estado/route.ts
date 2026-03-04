/**
 * API Routes: Cambiar Estado de Reserva
 *
 * PUT /api/tenant/[slug]/reservas/[id]/estado - Cambiar estado de reserva
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { updateEstadoReservaSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import {
  ReservaRepository,
  NovedadRepository,
  EvidenciaRepository,
} from "@/modules/reservas/repository";
import { ReservaService } from "@/modules/reservas/services/reserva.service";
import { EstadoReserva } from "@/modules/reservas/types";
import { AuthMiddleware } from "@/lib/middleware-modules/auth";
import { withTenantAccess } from "@/lib/tenant-access";

// PUT - Cambiar estado de reserva
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    if (!tenant.connectionUrl) {
      return NextResponse.json(
        { error: "Tenant no aprovisionado. Base de datos no configurada." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = updateEstadoReservaSchema.parse(body);
    // Convertir el estado del schema a enum
    const data = {
      ...parsed,
      estado: parsed.estado as EstadoReserva,
    };

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicios
    const reservaRepo = new ReservaRepository(tenantPrisma as never);
    const novedadRepo = new NovedadRepository(tenantPrisma as never);
    const evidenciaRepo = new EvidenciaRepository(tenantPrisma as never);
    const reservaService = new ReservaService(reservaRepo, novedadRepo, evidenciaRepo);

    // Obtener usuario de sesión desde JWT
    const authContext = await AuthMiddleware.getInstance().authenticate(request);
    const usuarioId = authContext?.user?.id;

    // Cambiar estado
    const reservaActualizada = await reservaService.cambiarEstado(id, data, usuarioId);

    return NextResponse.json({
      success: true,
      data: reservaActualizada,
      message: "Estado de reserva actualizado exitosamente",
    });
  } catch (error) {
    logger.error({ error }, "Error cambiando estado de reserva");
    return handleApiError(error);
  }
}
