/**
 * API de Sprints del Proyecto (Modo Scrum)
 *
 * GET  - Lista todos los sprints del proyecto
 * POST - Crea un nuevo sprint
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";

// Schema de validación para crear sprint
const createSprintSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido").max(100),
  objetivo: z.string().optional(),
  duracionSemanas: z.number().min(1).max(4).default(2),
  fechaInicio: z.string(),
  fechaFin: z.string(),
  velocidadPlanificada: z.number().min(0).optional(),
});

// GET - Lista sprints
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

    // TODO: Verificar que el proyecto sea modo SCRUM

    // TODO: Conectar a la BD del tenant y obtener sprints
    const sprints = [
      {
        id: "sprint-0",
        numero: 0,
        nombre: "Sprint 0 - Configuración",
        objetivo: "Configurar el proyecto, definir roles, crear artefactos iniciales y alinear al equipo.",
        esSprint0: true,
        duracionSemanas: 1,
        fechaInicio: "2025-01-15",
        fechaFin: "2025-01-22",
        estado: "COMPLETADO",
        velocidadPlanificada: null,
        velocidadReal: null,
        metricas: {
          totalItems: 5,
          itemsCompletados: 5,
          porcentajeCompletado: 100,
        },
      },
      {
        id: "sprint-1",
        numero: 1,
        nombre: "Sprint 1",
        objetivo: "Implementar funcionalidades base del catálogo de productos",
        esSprint0: false,
        duracionSemanas: 2,
        fechaInicio: "2025-01-22",
        fechaFin: "2025-02-05",
        estado: "EN_PROGRESO",
        velocidadPlanificada: 21,
        velocidadReal: null,
        metricas: {
          totalItems: 8,
          itemsCompletados: 4,
          storyPointsPlanificados: 21,
          storyPointsCompletados: 13,
          porcentajeCompletado: 50,
        },
      },
      {
        id: "sprint-2",
        numero: 2,
        nombre: "Sprint 2",
        objetivo: "Desarrollar módulo de gestión de pedidos",
        esSprint0: false,
        duracionSemanas: 2,
        fechaInicio: "2025-02-05",
        fechaFin: "2025-02-19",
        estado: "PLANIFICADO",
        velocidadPlanificada: 21,
        velocidadReal: null,
        metricas: {
          totalItems: 0,
          itemsCompletados: 0,
          porcentajeCompletado: 0,
        },
      },
    ];

    // Calcular velocidad promedio
    const sprintsCompletados = sprints.filter(
      (s) => s.estado === "COMPLETADO" && s.velocidadReal !== null
    );
    const velocidadPromedio =
      sprintsCompletados.length > 0
        ? sprintsCompletados.reduce((sum, s) => sum + (s.velocidadReal || 0), 0) /
          sprintsCompletados.length
        : null;

    return NextResponse.json({
      success: true,
      data: sprints,
      resumen: {
        totalSprints: sprints.length,
        sprintActual: sprints.find((s) => s.estado === "EN_PROGRESO"),
        sprintsCompletados: sprintsCompletados.length,
        velocidadPromedio,
      },
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo sprints"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear sprint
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
    const validatedData = createSprintSchema.parse(body);

    // TODO: Verificar que el proyecto sea modo SCRUM
    // TODO: Obtener siguiente número de sprint
    // TODO: Conectar a la BD del tenant y crear sprint

    const nuevoSprint = {
      id: `sprint-${Date.now()}`,
      numero: 3, // Se calculará automáticamente
      ...validatedData,
      esSprint0: false,
      estado: "PLANIFICADO",
      velocidadReal: null,
      proyectoId,
      createdAt: new Date().toISOString(),
    };

    logger.info(
      { sprintId: nuevoSprint.id, proyectoId, slug },
      "Sprint creado exitosamente"
    );

    return NextResponse.json(
      {
        success: true,
        data: nuevoSprint,
        message: "Sprint creado exitosamente",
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
      "Error creando sprint"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
