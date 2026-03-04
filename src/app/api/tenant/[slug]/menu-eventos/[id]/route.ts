/**
 * API Routes: Menú de Eventos Individual
 *
 * GET    /api/tenant/[slug]/menu-eventos/[id] - Obtener menú
 * PUT    /api/tenant/[slug]/menu-eventos/[id] - Actualizar menú
 * DELETE /api/tenant/[slug]/menu-eventos/[id] - Desactivar menú
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { updateMenuEventoSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { MenuEventoService } from "@/modules/reservas/services/calculadora.service";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Obtener menú por ID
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
    const menuService = new MenuEventoService(tenantPrisma as never);

    // Obtener menú
    const menu = await menuService.obtenerMenu(id);

    if (!menu) {
      return NextResponse.json({ error: "Menú no encontrado" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: menu,
    });
  } catch (error) {
    logger.error({ error }, "Error obteniendo menú");
    return handleApiError(error);
  }
}

// PUT - Actualizar menú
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
    const parsed = updateMenuEventoSchema.parse(body);
    // Convertir null a undefined
    const data = {
      ...parsed,
      descripcion: parsed.descripcion === null ? undefined : parsed.descripcion,
      componentesJson: parsed.componentesJson === undefined ? undefined : parsed.componentesJson,
    };

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const menuService = new MenuEventoService(tenantPrisma as never);

    // Actualizar menú
    const menuActualizado = await menuService.actualizarMenu(id, data);

    return NextResponse.json({
      success: true,
      data: menuActualizado,
      message: "Menú actualizado exitosamente",
    });
  } catch (error) {
    logger.error({ error }, "Error actualizando menú");
    return handleApiError(error);
  }
}

// DELETE - Desactivar menú (soft delete)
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
    const menuService = new MenuEventoService(tenantPrisma as never);

    // Desactivar menú
    await menuService.desactivarMenu(id);

    return NextResponse.json({
      success: true,
      message: "Menú desactivado exitosamente",
    });
  } catch (error) {
    logger.error({ error }, "Error desactivando menú");
    return handleApiError(error);
  }
}
