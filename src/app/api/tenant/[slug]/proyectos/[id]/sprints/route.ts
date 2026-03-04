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
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess } from "@/lib/tenant-access";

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

    // Obtener sprints del proyecto
    const sprints = await (tenantPrisma as any).sprint.findMany({
      where: { proyectoId },
      orderBy: { numero: "asc" },
      include: {
        _count: {
          select: { sprintBacklogItems: true },
        },
      },
    });

    // Formatear sprints
    const formattedSprints = sprints.map((s: any) => ({
      id: s.id,
      numero: s.numero,
      nombre: s.nombre,
      objetivo: s.objetivo,
      esSprint0: s.esSprint0 || false,
      duracionSemanas: s.duracionSemanas,
      fechaInicio: s.fechaInicio?.toISOString().split("T")[0],
      fechaFin: s.fechaFin?.toISOString().split("T")[0],
      estado: s.estado,
      velocidadPlanificada: s.velocidadPlanificada,
      velocidadReal: s.velocidadReal,
      metricas: {
        totalItems: s._count?.sprintBacklogItems || 0,
      },
    }));

    // Calcular velocidad promedio
    const sprintsCompletados = formattedSprints.filter(
      (s: any) => s.estado === "COMPLETADO" && s.velocidadReal !== null
    );
    const velocidadPromedio =
      sprintsCompletados.length > 0
        ? sprintsCompletados.reduce((sum: number, s: any) => sum + (s.velocidadReal || 0), 0) /
          sprintsCompletados.length
        : null;

    return NextResponse.json({
      success: true,
      data: formattedSprints,
      resumen: {
        totalSprints: formattedSprints.length,
        sprintActual: formattedSprints.find((s: any) => s.estado === "EN_PROGRESO") || null,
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
    const validatedData = createSprintSchema.parse(body);

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Obtener siguiente número de sprint
    const lastSprint = await (tenantPrisma as any).sprint.findFirst({
      where: { proyectoId },
      orderBy: { numero: "desc" },
      select: { numero: true },
    });
    const nextNumero = (lastSprint?.numero ?? -1) + 1;

    // Crear sprint
    const nuevoSprint = await (tenantPrisma as any).sprint.create({
      data: {
        proyectoId,
        numero: nextNumero,
        nombre: validatedData.nombre,
        objetivo: validatedData.objetivo,
        duracionSemanas: validatedData.duracionSemanas,
        fechaInicio: new Date(validatedData.fechaInicio),
        fechaFin: new Date(validatedData.fechaFin),
        velocidadPlanificada: validatedData.velocidadPlanificada,
        estado: "PLANIFICADO",
        esSprint0: false,
      },
    });

    logger.info(
      { sprintId: nuevoSprint.id, proyectoId, slug, numero: nextNumero },
      "Sprint creado exitosamente"
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          id: nuevoSprint.id,
          numero: nuevoSprint.numero,
          nombre: nuevoSprint.nombre,
          objetivo: nuevoSprint.objetivo,
          duracionSemanas: nuevoSprint.duracionSemanas,
          fechaInicio: nuevoSprint.fechaInicio?.toISOString().split("T")[0],
          fechaFin: nuevoSprint.fechaFin?.toISOString().split("T")[0],
          estado: nuevoSprint.estado,
          esSprint0: nuevoSprint.esSprint0,
        },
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
