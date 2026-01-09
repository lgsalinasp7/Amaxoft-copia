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
    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // Obtener filtros
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get("tipo");
    const estado = searchParams.get("estado");
    const prioridad = searchParams.get("prioridad");

    // TODO: Conectar a la BD del tenant y obtener backlog items
    const backlogItems = [
      {
        id: "pbi-1",
        titulo: "Registro de usuarios",
        descripcion: "Implementar el flujo de registro de nuevos usuarios",
        comoUsuario: "visitante del sitio",
        quiero: "poder crear una cuenta",
        paraque: "acceder a las funcionalidades de la plataforma",
        tipo: "USER_STORY",
        prioridad: "MUST_HAVE",
        orden: 1,
        storyPoints: 5,
        estado: "COMPLETADO",
        criteriosAceptacion:
          "- El usuario puede registrarse con email\n- Se envía email de confirmación\n- La contraseña cumple requisitos de seguridad",
        etiquetas: ["autenticación", "usuarios"],
        sprintActual: { id: "sprint-1", numero: 1, nombre: "Sprint 1" },
      },
      {
        id: "pbi-2",
        titulo: "Catálogo de productos",
        descripcion: "Visualización del catálogo de productos con filtros",
        tipo: "USER_STORY",
        prioridad: "MUST_HAVE",
        orden: 2,
        storyPoints: 8,
        estado: "EN_SPRINT",
        etiquetas: ["productos", "frontend"],
        sprintActual: { id: "sprint-1", numero: 1, nombre: "Sprint 1" },
      },
      {
        id: "pbi-3",
        titulo: "Carrito de compras",
        descripcion: "Implementar funcionalidad de carrito",
        tipo: "USER_STORY",
        prioridad: "SHOULD_HAVE",
        orden: 3,
        storyPoints: 13,
        estado: "LISTO",
        etiquetas: ["compras", "frontend"],
        sprintActual: null,
      },
      {
        id: "pbi-4",
        titulo: "Bug: Error en cálculo de impuestos",
        descripcion: "El cálculo de impuestos no considera excepciones regionales",
        tipo: "BUG",
        prioridad: "ALTA",
        orden: 4,
        storyPoints: 3,
        estado: "REFINADO",
        etiquetas: ["bug", "finanzas"],
        sprintActual: null,
      },
      {
        id: "pbi-5",
        titulo: "Optimización de consultas BD",
        descripcion: "Las consultas a la base de datos están tardando más de 3 segundos",
        tipo: "TECHNICAL_DEBT",
        prioridad: "SHOULD_HAVE",
        orden: 5,
        storyPoints: 5,
        estado: "NUEVO",
        etiquetas: ["performance", "backend"],
        sprintActual: null,
      },
    ];

    // Filtrar
    let filteredItems = backlogItems;
    if (tipo) filteredItems = filteredItems.filter((item) => item.tipo === tipo);
    if (estado) filteredItems = filteredItems.filter((item) => item.estado === estado);
    if (prioridad) filteredItems = filteredItems.filter((item) => item.prioridad === prioridad);

    // Calcular métricas
    const metricas = {
      totalItems: backlogItems.length,
      itemsPorEstado: {
        NUEVO: backlogItems.filter((i) => i.estado === "NUEVO").length,
        REFINADO: backlogItems.filter((i) => i.estado === "REFINADO").length,
        LISTO: backlogItems.filter((i) => i.estado === "LISTO").length,
        EN_SPRINT: backlogItems.filter((i) => i.estado === "EN_SPRINT").length,
        COMPLETADO: backlogItems.filter((i) => i.estado === "COMPLETADO").length,
      },
      totalStoryPoints: backlogItems.reduce((sum, i) => sum + (i.storyPoints || 0), 0),
      storyPointsCompletados: backlogItems
        .filter((i) => i.estado === "COMPLETADO")
        .reduce((sum, i) => sum + (i.storyPoints || 0), 0),
    };

    return NextResponse.json({
      success: true,
      data: filteredItems,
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
    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = createBacklogItemSchema.parse(body);

    // TODO: Conectar a la BD del tenant y crear item
    const nuevoItem = {
      id: `pbi-${Date.now()}`,
      ...validatedData,
      orden: 999, // Se calculará al insertar
      estado: "NUEVO",
      etiquetas: validatedData.etiquetas || [],
      proyectoId,
      createdAt: new Date().toISOString(),
    };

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
