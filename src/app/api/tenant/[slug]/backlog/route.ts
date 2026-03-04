/**
 * API de Product Backlog del Tenant
 *
 * GET  - Lista todos los items del backlog de todos los proyectos
 * POST - Crea un nuevo item en el backlog
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Lista items del backlog
export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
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

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Obtener filtros de query params
    const { searchParams } = new URL(request.url);
    const proyectoId = searchParams.get("proyectoId");
    const estado = searchParams.get("estado");
    const prioridad = searchParams.get("prioridad");

    // Construir filtros
    const where: Record<string, unknown> = {};
    if (proyectoId) where.proyectoId = proyectoId;
    if (estado) where.estado = estado;
    if (prioridad) where.prioridad = prioridad;

    // Consultar items del backlog
    const items = await (tenantPrisma as any).productBacklogItem.findMany({
      where,
      include: {
        proyecto: {
          select: {
            id: true,
            nombre: true,
          },
        },
        sprintItems: {
          where: {
            sprint: {
              estado: "EN_PROGRESO",
            },
          },
          include: {
            sprint: {
              select: {
                id: true,
                numero: true,
                nombre: true,
              },
            },
          },
          take: 1,
        },
      },
      orderBy: [{ orden: "asc" }, { createdAt: "desc" }],
    });

    // Transformar datos
    const transformedItems = items.map((item: Record<string, unknown>) => ({
      id: item.id as string,
      titulo: item.titulo as string,
      descripcion: item.descripcion as string,
      tipo: item.tipo as string,
      prioridad: item.prioridad as string,
      storyPoints: item.storyPoints as number | null,
      estado: item.estado as string,
      proyecto: item.proyecto as Record<string, unknown> | null,
      sprintActual:
        ((item.sprintItems as Array<Record<string, unknown>> | undefined)?.[0]?.sprint as Record<
          string,
          unknown
        > | null) || null,
    }));

    return NextResponse.json({
      success: true,
      data: transformedItems,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo backlog"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear item del backlog
export async function POST(request: NextRequest, { params }: { params: { slug: string } }) {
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

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Obtener el siguiente orden
    const maxOrden = await (tenantPrisma as any).productBacklogItem.findFirst({
      where: { proyectoId: body.proyectoId },
      orderBy: { orden: "desc" },
      select: { orden: true },
    });

    const nuevoItem = await (tenantPrisma as any).productBacklogItem.create({
      data: {
        proyectoId: body.proyectoId,
        titulo: body.titulo,
        descripcion: body.descripcion,
        tipo: body.tipo || "USER_STORY",
        prioridad: body.prioridad || "MEDIA",
        orden: (maxOrden?.orden || 0) + 1,
        storyPoints: body.storyPoints,
        horasEstimadas: body.horasEstimadas,
        estado: body.estado || "NUEVO",
        criteriosAceptacion: body.criteriosAceptacion,
        etiquetas: body.etiquetas || [],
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

    return NextResponse.json(
      {
        success: true,
        data: nuevoItem,
        message: "Item del backlog creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando item del backlog"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
