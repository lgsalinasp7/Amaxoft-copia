/**
 * API Routes: Motivos de Reserva
 *
 * GET /api/tenant/[slug]/motivos - Listar motivos
 * POST /api/tenant/[slug]/motivos - Crear motivo
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { createMotivoReservaSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { MotivoReservaRepository } from "@/modules/reservas/repository";
import { MotivoReservaService } from "@/modules/reservas/services/reserva.service";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Listar motivos de reserva
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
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

    const { searchParams } = new URL(request.url);
    const soloActivos = searchParams.get("activos") !== "false";

    logger.info({ slug, soloActivos }, "Listando motivos de reserva");

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const motivoRepo = new MotivoReservaRepository(tenantPrisma as never);
    const motivoService = new MotivoReservaService(motivoRepo);

    // Listar motivos
    const motivos = await motivoService.listarMotivos(soloActivos);

    return NextResponse.json({
      success: true,
      data: motivos,
    });
  } catch (error) {
    logger.error({ error }, "Error listando motivos");
    return handleApiError(error);
  }
}

// POST - Crear motivo
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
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

    // Validar datos
    const parsed = createMotivoReservaSchema.parse(body);
    // Convertir null a undefined para compatibilidad con el tipo
    const data = {
      ...parsed,
      descripcion: parsed.descripcion === null ? undefined : parsed.descripcion,
    };

    logger.info({ slug, data }, "Creando motivo de reserva");

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const motivoRepo = new MotivoReservaRepository(tenantPrisma as never);
    const motivoService = new MotivoReservaService(motivoRepo);

    // Crear motivo
    const motivo = await motivoService.crearMotivo(data);

    return NextResponse.json(
      {
        success: true,
        data: motivo,
        message: "Motivo creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creando motivo");
    return handleApiError(error);
  }
}
