/**
 * API de Proyectos del Tenant
 *
 * GET  - Lista todos los proyectos del tenant
 * POST - Crea un nuevo proyecto (Sencillo o Scrum)
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";

// Helper para transformar strings vacíos a undefined
const emptyStringToUndefined = (val: string | undefined) =>
  val === "" || val === undefined ? undefined : val;

// Schema de validación para crear proyecto
const createProyectoSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido").max(200),
  descripcion: z.string().optional().transform(emptyStringToUndefined),
  metodoGestion: z.enum(["SENCILLO", "SCRUM"]).default("SENCILLO"),
  fechaInicio: z.string().optional().transform(emptyStringToUndefined),
  fechaFinEstimada: z.string().optional().transform(emptyStringToUndefined),
  presupuestoEstimado: z.number().optional(),
  prioridad: z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]).optional(),
  clienteNombre: z.string().optional().transform(emptyStringToUndefined),
  clienteEmail: z
    .string()
    .optional()
    .transform(emptyStringToUndefined)
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: "Email inválido",
    }),
  clienteTelefono: z.string().optional().transform(emptyStringToUndefined),
  objetivoProyecto: z.string().optional().transform(emptyStringToUndefined),
  visionProducto: z.string().optional().transform(emptyStringToUndefined),
});

// Schema de filtros
const filtersSchema = z.object({
  metodoGestion: z.enum(["SENCILLO", "SCRUM"]).optional(),
  estado: z.enum(["PLANIFICACION", "EN_PROGRESO", "EN_PAUSA", "COMPLETADO", "CANCELADO"]).optional(),
  prioridad: z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]).optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});

// GET - Lista proyectos
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // Obtener filtros de query params
    const { searchParams } = new URL(request.url);
    const filters = filtersSchema.parse({
      metodoGestion: searchParams.get("metodoGestion") || undefined,
      estado: searchParams.get("estado") || undefined,
      prioridad: searchParams.get("prioridad") || undefined,
      search: searchParams.get("search") || undefined,
      page: searchParams.get("page") || 1,
      limit: searchParams.get("limit") || 10,
    });

    // TODO: Conectar a la BD del tenant usando connectionUrl
    // Por ahora, retornamos datos de ejemplo
    const proyectos = [
      {
        id: "prj-1",
        codigo: "PRY-000001",
        nombre: "Sistema de Inventarios",
        descripcion: "Implementación del nuevo sistema de inventarios",
        metodoGestion: "SENCILLO",
        estado: "EN_PROGRESO",
        prioridad: "ALTA",
        fechaInicio: "2024-12-01",
        fechaFinEstimada: "2025-02-28",
        porcentajeAvance: 45,
        clienteNombre: "Empresa ABC",
        createdAt: "2024-12-01T10:00:00Z",
      },
      {
        id: "prj-2",
        codigo: "PRY-000002",
        nombre: "App Móvil Ventas",
        descripcion: "Desarrollo de aplicación móvil para fuerza de ventas",
        metodoGestion: "SCRUM",
        estado: "PLANIFICACION",
        prioridad: "MEDIA",
        fechaInicio: "2025-01-15",
        fechaFinEstimada: "2025-06-30",
        porcentajeAvance: 0,
        clienteNombre: "Distribuidora XYZ",
        sprintsTotal: 8,
        sprintActual: 0,
        createdAt: "2024-12-15T14:30:00Z",
      },
    ];

    // Filtrar por metodoGestion si se especifica
    let filteredProyectos = proyectos;
    if (filters.metodoGestion) {
      filteredProyectos = filteredProyectos.filter((p) => p.metodoGestion === filters.metodoGestion);
    }
    if (filters.estado) {
      filteredProyectos = filteredProyectos.filter((p) => p.estado === filters.estado);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredProyectos = filteredProyectos.filter(
        (p) =>
          p.nombre.toLowerCase().includes(searchLower) ||
          p.descripcion?.toLowerCase().includes(searchLower) ||
          p.codigo.toLowerCase().includes(searchLower)
      );
    }

    return NextResponse.json({
      success: true,
      data: filteredProyectos,
      pagination: {
        total: filteredProyectos.length,
        page: filters.page,
        pageSize: filters.limit,
        totalPages: Math.ceil(filteredProyectos.length / filters.limit),
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Parámetros inválidos", details: error.issues },
        { status: 400 }
      );
    }

    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo proyectos"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear proyecto
export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = createProyectoSchema.parse(body);

    // TODO: Conectar a la BD del tenant y crear el proyecto
    // TODO: Si es modo SENCILLO, crear OrdenTrabajo asociada
    // TODO: Si es modo SCRUM, crear equipo inicial y Sprint 0

    const nuevoProyecto = {
      id: `prj-${Date.now()}`,
      codigo: `PRY-${Date.now().toString().slice(-6).padStart(6, "0")}`,
      ...validatedData,
      estado: "PLANIFICACION",
      porcentajeAvance: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Si es Scrum, agregar info de sprint inicial
    if (validatedData.metodoGestion === "SCRUM") {
      Object.assign(nuevoProyecto, {
        equipos: [{ id: "eq-1", nombre: "Equipo de Desarrollo", miembrosCount: 0 }],
        sprints: [
          {
            id: "spr-1",
            numero: 0,
            nombre: "Sprint 0 - Configuración",
            estado: "PLANIFICADO",
          },
        ],
      });
    }

    logger.info({ proyectoId: nuevoProyecto.id, slug }, "Proyecto creado exitosamente");

    return NextResponse.json(
      {
        success: true,
        data: nuevoProyecto,
        message:
          validatedData.metodoGestion === "SCRUM"
            ? "Proyecto Scrum creado exitosamente. Se ha creado el equipo inicial y Sprint 0."
            : "Proyecto creado exitosamente.",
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
      "Error creando proyecto"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
