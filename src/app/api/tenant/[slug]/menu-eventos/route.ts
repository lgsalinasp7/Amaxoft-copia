/**
 * API Routes: Menú de Eventos
 *
 * GET /api/tenant/[slug]/menu-eventos - Listar menús
 * POST /api/tenant/[slug]/menu-eventos - Crear menú
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { createMenuEventoSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { MenuEventoService } from "@/modules/reservas/services/calculadora.service";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Listar menús de eventos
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

    logger.info({ slug, soloActivos }, "Listando menús de eventos");

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const menuService = new MenuEventoService(tenantPrisma as never);

    // Listar menús
    const menus = await menuService.listarMenus(soloActivos);

    return NextResponse.json({
      success: true,
      data: menus,
    });
  } catch (error) {
    logger.error({ error }, "Error listando menús");
    return handleApiError(error);
  }
}

// POST - Crear menú de eventos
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
    const parsed = createMenuEventoSchema.parse(body);
    // Convertir null a undefined
    const data = {
      ...parsed,
      descripcion: parsed.descripcion === null ? undefined : parsed.descripcion,
    };

    logger.info({ slug, data }, "Creando menú de eventos");

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const menuService = new MenuEventoService(tenantPrisma as never);

    // Crear menú
    const menu = await menuService.crearMenu(data);

    return NextResponse.json(
      {
        success: true,
        data: menu,
        message: "Menú creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creando menú");
    return handleApiError(error);
  }
}
