/**
 * API de Product Backlog del Proyecto (Modo Scrum)
 *
 * GET  - Lista todos los items del Product Backlog
 * POST - Crea un nuevo item en el backlog
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess } from "@/lib/tenant-access";

// Schema de validación para crear item
const createBacklogItemSchema = z.object({
  titulo: z.string().min(1, "El título es requerido").max(200),
  descripcion: z.string().optional(),
  comoUsuario: z.string().optional(),
  quiero: z.string().optional(),
  paraque: z.string().optional(),
  tipo: z
    .enum(["USER_STORY", "BUG", "TECHNICAL_DEBT", "SPIKE", "TASK", "EPIC"])
    .default("USER_STORY"),
  prioridad: z
    .enum(["MUST_HAVE", "SHOULD_HAVE", "COULD_HAVE", "WONT_HAVE", "ALTA", "MEDIA", "BAJA"])
    .default("MEDIA"),
  storyPoints: z.number().min(0).optional(),
  horasEstimadas: z.number().min(0).optional(),
  criteriosAceptacion: z.string().optional(),
  etiquetas: z.array(z.string()).optional(),
});

// GET - Lista items del backlog
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id: proyectoId } = await params;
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

    // Obtener filtros
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get("tipo");
    const estado = searchParams.get("estado");
    const prioridad = searchParams.get("prioridad");

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Construir filtros
    const where: Record<string, unknown> = { proyectoId };
    if (tipo) where.tipo = tipo;
    if (estado) where.estado = estado;
    if (prioridad) where.prioridad = prioridad;

    // Obtener items del backlog
    const backlogItems = await (tenantPrisma as any).productBacklogItem.findMany({
      where,
      orderBy: { orden: "asc" },
    });

    // Obtener todos los items para métricas (sin filtros)
    const allItems = await (tenantPrisma as any).productBacklogItem.findMany({
      where: { proyectoId },
      select: { estado: true, storyPoints: true },
    });

    // Calcular métricas
    const metricas = {
      totalItems: allItems.length,
      itemsPorEstado: {
        NUEVO: allItems.filter((i: any) => i.estado === "NUEVO").length,
        REFINADO: allItems.filter((i: any) => i.estado === "REFINADO").length,
        LISTO: allItems.filter((i: any) => i.estado === "LISTO").length,
        EN_SPRINT: allItems.filter((i: any) => i.estado === "EN_SPRINT").length,
        COMPLETADO: allItems.filter((i: any) => i.estado === "COMPLETADO").length,
      },
      totalStoryPoints: allItems.reduce((sum: number, i: any) => sum + (i.storyPoints || 0), 0),
      storyPointsCompletados: allItems
        .filter((i: any) => i.estado === "COMPLETADO")
        .reduce((sum: number, i: any) => sum + (i.storyPoints || 0), 0),
    };

    return NextResponse.json({
      success: true,
      data: backlogItems,
      metricas,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo backlog"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear item en backlog
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id: proyectoId } = await params;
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
    const validatedData = createBacklogItemSchema.parse(body);

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Obtener siguiente orden
    const lastItem = await (tenantPrisma as any).productBacklogItem.findFirst({
      where: { proyectoId },
      orderBy: { orden: "desc" },
      select: { orden: true },
    });
    const nextOrden = (lastItem?.orden ?? 0) + 1;

    // Crear item
    const nuevoItem = await (tenantPrisma as any).productBacklogItem.create({
      data: {
        proyectoId,
        titulo: validatedData.titulo,
        descripcion: validatedData.descripcion,
        comoUsuario: validatedData.comoUsuario,
        quiero: validatedData.quiero,
        paraque: validatedData.paraque,
        tipo: validatedData.tipo,
        prioridad: validatedData.prioridad,
        storyPoints: validatedData.storyPoints,
        horasEstimadas: validatedData.horasEstimadas,
        criteriosAceptacion: validatedData.criteriosAceptacion,
        estado: "NUEVO",
        orden: nextOrden,
      },
    });

    logger.info(
      { backlogItemId: nuevoItem.id, proyectoId, slug },
      "Item de backlog creado exitosamente"
    );

    return NextResponse.json(
      {
        success: true,
        data: nuevoItem,
        message: "Item agregado al backlog exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos inválidos", details: error.issues },
        { status: 400 }
      );
    }

    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando item de backlog"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
