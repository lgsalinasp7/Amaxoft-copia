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
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import {
  ReservaRepository,
  NovedadRepository,
  EvidenciaRepository,
} from "@/modules/reservas/repository";
import { ReservaService } from "@/modules/reservas/services/reserva.service";
import { TipoEvidencia, OrigenEvidencia } from "@/modules/reservas/types";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Listar evidencias de una reserva
export async function GET(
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

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicios
    const reservaRepo = new ReservaRepository(tenantPrisma as never);
    const novedadRepo = new NovedadRepository(tenantPrisma as never);
    const evidenciaRepo = new EvidenciaRepository(tenantPrisma as never);
    const reservaService = new ReservaService(reservaRepo, novedadRepo, evidenciaRepo);

    // Obtener evidencias
    const evidencias = await reservaService.obtenerEvidencias(id);

    return NextResponse.json({
      success: true,
      data: evidencias,
    });
  } catch (error) {
    logger.error({ error }, "Error obteniendo evidencias");
    return handleApiError(error);
  }
}

// POST - Subir evidencia
export async function POST(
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
    const parsed = createEvidenciaSchema.parse({
      ...body,
      reservaId: id,
    });
    // Convertir los enums del schema y null a undefined
    const data = {
      ...parsed,
      tipo: parsed.tipo as TipoEvidencia,
      origen: parsed.origen as OrigenEvidencia,
      nombre: parsed.nombre === null ? undefined : parsed.nombre,
      descripcion: parsed.descripcion === null ? undefined : parsed.descripcion,
    };

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicios
    const reservaRepo = new ReservaRepository(tenantPrisma as never);
    const novedadRepo = new NovedadRepository(tenantPrisma as never);
    const evidenciaRepo = new EvidenciaRepository(tenantPrisma as never);
    const reservaService = new ReservaService(reservaRepo, novedadRepo, evidenciaRepo);

    // Crear evidencia
    const evidencia = await reservaService.agregarEvidencia(data);

    return NextResponse.json(
      {
        success: true,
        data: evidencia,
        message: "Evidencia agregada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error agregando evidencia");
    return handleApiError(error);
  }
}
