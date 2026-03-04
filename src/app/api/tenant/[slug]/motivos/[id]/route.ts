/**
 * API Routes: Motivo de Reserva Individual
 *
 * GET    /api/tenant/[slug]/motivos/[id] - Obtener motivo
 * PUT    /api/tenant/[slug]/motivos/[id] - Actualizar motivo
 * DELETE /api/tenant/[slug]/motivos/[id] - Eliminar motivo
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { updateMotivoReservaSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { MotivoReservaRepository } from "@/modules/reservas/repository";
import { MotivoReservaService } from "@/modules/reservas/services/reserva.service";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Obtener motivo por ID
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

    // Crear servicio
    const motivoRepo = new MotivoReservaRepository(tenantPrisma as never);
    const motivoService = new MotivoReservaService(motivoRepo);

    // Obtener motivo
    const motivo = await motivoService.obtenerMotivo(id);

    if (!motivo) {
      return NextResponse.json({ error: "Motivo no encontrado" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: motivo,
    });
  } catch (error) {
    logger.error({ error }, "Error obteniendo motivo");
    return handleApiError(error);
  }
}

// PUT - Actualizar motivo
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
    const parsed = updateMotivoReservaSchema.parse(body);
    // Convertir null a undefined para compatibilidad con el tipo
    const data = {
      ...parsed,
      descripcion: parsed.descripcion === null ? undefined : parsed.descripcion,
    };

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const motivoRepo = new MotivoReservaRepository(tenantPrisma as never);
    const motivoService = new MotivoReservaService(motivoRepo);

    // Actualizar motivo
    const motivoActualizado = await motivoService.actualizarMotivo(id, data);

    return NextResponse.json({
      success: true,
      data: motivoActualizado,
      message: "Motivo actualizado exitosamente",
    });
  } catch (error) {
    logger.error({ error }, "Error actualizando motivo");
    return handleApiError(error);
  }
}

// DELETE - Eliminar motivo (soft delete: activo = false)
export async function DELETE(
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

    // Crear servicio
    const motivoRepo = new MotivoReservaRepository(tenantPrisma as never);
    const motivoService = new MotivoReservaService(motivoRepo);

    // Desactivar motivo (soft delete)
    await motivoService.desactivarMotivo(id);

    return NextResponse.json({
      success: true,
      message: "Motivo desactivado exitosamente",
    });
  } catch (error) {
    logger.error({ error }, "Error eliminando motivo");
    return handleApiError(error);
  }
}
