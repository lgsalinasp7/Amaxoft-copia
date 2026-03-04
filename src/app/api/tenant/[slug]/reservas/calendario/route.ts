/**
 * API Routes: Calendario de Reservas
 *
 * GET /api/tenant/[slug]/reservas/calendario - Obtener reservas para calendario
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { z } from "zod";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import {
  ReservaRepository,
  NovedadRepository,
  EvidenciaRepository,
} from "@/modules/reservas/repository";
import { ReservaService } from "@/modules/reservas/services/reserva.service";
import { withTenantAccess } from "@/lib/tenant-access";

const calendarioQuerySchema = z.object({
  fechaInicio: z.coerce.date(),
  fechaFin: z.coerce.date(),
});

// GET - Obtener reservas para el calendario (por rango de fechas)
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const { searchParams } = new URL(request.url);

    // Parsear fechas del rango
    const query = calendarioQuerySchema.parse({
      fechaInicio: searchParams.get("fechaInicio"),
      fechaFin: searchParams.get("fechaFin"),
    });

    // Validar tenant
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

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicios
    const reservaRepo = new ReservaRepository(tenantPrisma as never);
    const novedadRepo = new NovedadRepository(tenantPrisma as never);
    const evidenciaRepo = new EvidenciaRepository(tenantPrisma as never);
    const reservaService = new ReservaService(reservaRepo, novedadRepo, evidenciaRepo);

    // Obtener reservas del rango
    const reservas = await reservaService.obtenerReservasPorRango(
      query.fechaInicio,
      query.fechaFin
    );

    logger.info(
      { slug, fechaInicio: query.fechaInicio, fechaFin: query.fechaFin, count: reservas.length },
      "Reservas de calendario obtenidas"
    );

    return NextResponse.json({
      success: true,
      data: reservas,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Parámetros inválidos. Se requieren fechaInicio y fechaFin.",
          details: error.issues,
        },
        { status: 400 }
      );
    }
    logger.error({ error }, "Error obteniendo calendario");
    return handleApiError(error);
  }
}
