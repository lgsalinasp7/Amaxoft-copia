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
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import {
  ReservaRepository,
  NovedadRepository,
  EvidenciaRepository,
} from "@/modules/reservas/repository";
import { ReservaService } from "@/modules/reservas/services/reserva.service";
import { TipoNovedad } from "@/modules/reservas/types";
import { AuthMiddleware } from "@/lib/middleware-modules/auth";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Listar novedades de una reserva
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

    // Obtener novedades
    const novedades = await reservaService.obtenerNovedades(id);

    return NextResponse.json({
      success: true,
      data: novedades,
    });
  } catch (error) {
    logger.error({ error }, "Error obteniendo novedades");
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
    const parsed = createNovedadSchema.parse({
      ...body,
      reservaId: id,
    });
    // Convertir el tipo del schema a enum y null a undefined
    const data = {
      ...parsed,
      tipo: parsed.tipo as TipoNovedad,
      fechaCompromiso: parsed.fechaCompromiso === null ? undefined : parsed.fechaCompromiso,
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

    if (!usuarioId) {
      return NextResponse.json(
        { error: "Usuario no autenticado. Se requiere autenticación para crear novedades." },
        { status: 401 }
      );
    }

    // Crear novedad
    const novedad = await reservaService.agregarNovedad(data, usuarioId);

    return NextResponse.json(
      {
        success: true,
        data: novedad,
        message: "Novedad creada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creando novedad");
    return handleApiError(error);
  }
}
