/**
 * API de Tareas del Proyecto (Modo Sencillo)
 *
 * GET  - Lista todas las tareas del proyecto
 * POST - Crea una nueva tarea
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { withTenantAccess } from "@/lib/tenant-access";

// Schema de validación para crear tarea
const createTareaSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido").max(200),
  descripcion: z.string().optional(),
  fechaFinEstimada: z.string().optional(),
  horasEstimadas: z.number().min(0).optional(),
  asignadoAId: z.string().optional(),
  prioridad: z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]).optional(),
});

// GET - Lista tareas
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

    // TODO: Conectar a la BD del tenant y obtener tareas (Actividades de OrdenTrabajo)
    const tareas = [
      {
        id: "tarea-1",
        nombre: "Definir requerimientos",
        descripcion: "Levantamiento de requerimientos con el cliente",
        estado: "COMPLETADA",
        porcentaje: 100,
        orden: 1,
        horasEstimadas: 16,
        horasReales: 20,
        fechaInicio: "2024-12-01",
        fechaFinEstimada: "2024-12-05",
        fechaFinReal: "2024-12-04",
        asignadoA: { id: "u1", nombre: "Juan Pérez", email: "juan@empresa.com" },
      },
      {
        id: "tarea-2",
        nombre: "Diseño de base de datos",
        descripcion: "Diseño del modelo de datos",
        estado: "COMPLETADA",
        porcentaje: 100,
        orden: 2,
        horasEstimadas: 24,
        horasReales: 22,
        fechaInicio: "2024-12-05",
        fechaFinEstimada: "2024-12-10",
        fechaFinReal: "2024-12-09",
        asignadoA: { id: "u2", nombre: "María García", email: "maria@empresa.com" },
      },
      {
        id: "tarea-3",
        nombre: "Desarrollo módulo inventarios",
        descripcion: "Implementación del módulo principal de inventarios",
        estado: "EN_PROGRESO",
        porcentaje: 60,
        orden: 3,
        horasEstimadas: 80,
        horasReales: 48,
        fechaInicio: "2024-12-10",
        fechaFinEstimada: "2024-12-30",
        asignadoA: { id: "u1", nombre: "Juan Pérez", email: "juan@empresa.com" },
      },
      {
        id: "tarea-4",
        nombre: "Pruebas unitarias",
        descripcion: "Desarrollo de pruebas unitarias",
        estado: "PENDIENTE",
        porcentaje: 0,
        orden: 4,
        horasEstimadas: 40,
        fechaInicio: "2025-01-02",
        fechaFinEstimada: "2025-01-15",
        asignadoA: null,
      },
    ];

    // Calcular estadísticas
    const total = tareas.length;
    const completadas = tareas.filter((t) => t.estado === "COMPLETADA").length;
    const enProgreso = tareas.filter((t) => t.estado === "EN_PROGRESO").length;
    const pendientes = tareas.filter((t) => t.estado === "PENDIENTE").length;

    return NextResponse.json({
      success: true,
      data: tareas,
      estadisticas: {
        total,
        completadas,
        enProgreso,
        pendientes,
        porcentajeCompletado: Math.round((completadas / total) * 100),
      },
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo tareas del proyecto"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear tarea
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

    const body = await request.json();
    const validatedData = createTareaSchema.parse(body);

    // TODO: Conectar a la BD del tenant y crear tarea (Actividad en OrdenTrabajo)
    const nuevaTarea = {
      id: `tarea-${Date.now()}`,
      ...validatedData,
      estado: "PENDIENTE",
      porcentaje: 0,
      orden: 100, // Se calculará al insertar
      proyectoId,
      createdAt: new Date().toISOString(),
    };

    logger.info({ tareaId: nuevaTarea.id, proyectoId, slug }, "Tarea creada exitosamente");

    return NextResponse.json(
      {
        success: true,
        data: nuevaTarea,
        message: "Tarea creada exitosamente",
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
      "Error creando tarea"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
