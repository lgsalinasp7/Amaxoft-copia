/**
 * API de Product Backlog Item individual del Tenant
 *
 * GET  - Obtiene un item específico
 * PUT  - Actualiza un item
 * DELETE - Elimina un item
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Obtener item
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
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

    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    const item = await (tenantPrisma as any).productBacklogItem.findUnique({
      where: { id },
      include: {
        proyecto: {
          select: {
            id: true,
            nombre: true,
          },
        },
        sprintItems: {
          include: {
            sprint: {
              select: {
                id: true,
                numero: true,
                nombre: true,
                estado: true,
              },
            },
          },
        },
      },
    });

    if (!item) {
      return NextResponse.json({ error: "Item no encontrado" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: item,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo item del backlog"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// PUT - Actualizar item
export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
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
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    const itemActualizado = await (tenantPrisma as any).productBacklogItem.update({
      where: { id },
      data: {
        titulo: body.titulo,
        descripcion: body.descripcion,
        tipo: body.tipo,
        prioridad: body.prioridad,
        orden: body.orden,
        storyPoints: body.storyPoints,
        horasEstimadas: body.horasEstimadas,
        estado: body.estado,
        criteriosAceptacion: body.criteriosAceptacion,
        etiquetas: body.etiquetas,
        comoUsuario: body.comoUsuario,
        quiero: body.quiero,
        paraque: body.paraque,
      },
      include: {
        proyecto: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: itemActualizado,
      message: "Item actualizado exitosamente",
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error actualizando item del backlog"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// DELETE - Eliminar item
export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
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

    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    await (tenantPrisma as any).productBacklogItem.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Item eliminado exitosamente",
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error eliminando item del backlog"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
