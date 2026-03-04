/**
 * API de Proyectos del Tenant
 *
 * GET  - Lista todos los proyectos del tenant
 * POST - Crea un nuevo proyecto (Sencillo o Scrum)
 *
 * Usa la base de datos de Neon del tenant (tenant-schema.prisma)
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess, applyTenantScope, buildTenantScopedWhere } from "@/lib/tenant-access";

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
  estado: z
    .enum(["PLANIFICACION", "EN_PROGRESO", "EN_PAUSA", "COMPLETADO", "CANCELADO"])
    .optional(),
  prioridad: z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]).optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});

// GET - Lista proyectos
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

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Construir filtros para Prisma
    let where: any = {};
    if (filters.metodoGestion) {
      where.metodoGestion = filters.metodoGestion;
    }
    if (filters.estado) {
      where.estado = filters.estado;
    }
    if (filters.prioridad) {
      where.prioridad = filters.prioridad;
    }
    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: "insensitive" } },
        { descripcion: { contains: filters.search, mode: "insensitive" } },
        { codigo: { contains: filters.search, mode: "insensitive" } },
      ];
    }
    where = buildTenantScopedWhere(where, {
      tenantId: tenantAccess.context!.tenantId,
      productId: tenantAccess.context!.productId,
    });

    // Asegurar que limit y page sean números (z.coerce debería hacerlo, pero por seguridad)
    const page =
      typeof filters.page === "number" ? filters.page : parseInt(String(filters.page), 10) || 1;
    const limit =
      typeof filters.limit === "number" ? filters.limit : parseInt(String(filters.limit), 10) || 10;
    const numericLimit = limit > 0 && limit <= 100 ? limit : 10;

    // Determinar si el tenant usa Scrum (para incluir relaciones de sprints)
    const isScrum = tenant.appType === "adm-proyectos";

    // Construir include según appType - solo incluir sprints para tenants con Scrum
    const includeOptions = isScrum ? { _count: { select: { sprints: true } } } : undefined;

    // Consultar proyectos de la BD del tenant
    const [proyectos, total] = await Promise.all([
      (tenantPrisma as any).proyecto.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * numericLimit,
        take: numericLimit,
        ...(includeOptions ? { include: includeOptions } : {}),
      }),
      (tenantPrisma as any).proyecto.count({ where }),
    ]);

    // Formatear respuesta
    const formattedProyectos = proyectos.map((p: any) => ({
      id: p.id,
      codigo: p.codigo,
      nombre: p.nombre,
      descripcion: p.descripcion,
      metodoGestion: p.metodoGestion,
      estado: p.estado,
      prioridad: p.prioridad,
      fechaInicio: p.fechaInicio?.toISOString().split("T")[0],
      fechaFinEstimada: p.fechaFinEstimada?.toISOString().split("T")[0],
      porcentajeAvance: p.porcentajeAvance || 0,
      clienteNombre: p.clienteNombre,
      ...(isScrum
        ? {
            sprintsTotal: p._count?.sprints || 0,
            sprintActual: 0, // TODO: calcular sprint activo
          }
        : {}),
      createdAt: p.createdAt?.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: formattedProyectos,
      pagination: {
        total,
        page,
        pageSize: numericLimit,
        totalPages: Math.ceil(total / numericLimit),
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
    const validatedData = createProyectoSchema.parse(body);

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Determinar el método de gestión basado en el appType del tenant (no del request)
    // adm-gerencial siempre usa SENCILLO, adm-proyectos siempre usa SCRUM
    const isScrum = tenant.appType === "adm-proyectos";
    const effectiveMetodoGestion = isScrum ? "SCRUM" : "SENCILLO";

    // Generar código único
    const lastProyecto = await (tenantPrisma as any).proyecto.findFirst({
      orderBy: { createdAt: "desc" },
      select: { codigo: true },
    });

    let nextNumber = 1;
    if (lastProyecto?.codigo) {
      const match = lastProyecto.codigo.match(/PRY-(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }
    const codigo = `PRY-${nextNumber.toString().padStart(6, "0")}`;

    // Construir datos base del proyecto (comunes a ambos tipos)
    const projectData: Record<string, unknown> = {
      codigo,
      nombre: validatedData.nombre,
      descripcion: validatedData.descripcion,
      estado: "PLANIFICACION",
      prioridad: validatedData.prioridad || "MEDIA",
      fechaInicio: validatedData.fechaInicio ? new Date(validatedData.fechaInicio) : new Date(),
      fechaFinEstimada: validatedData.fechaFinEstimada
        ? new Date(validatedData.fechaFinEstimada)
        : null,
      presupuestoEstimado: validatedData.presupuestoEstimado,
      clienteNombre: validatedData.clienteNombre,
      clienteEmail: validatedData.clienteEmail,
      clienteTelefono: validatedData.clienteTelefono,
      objetivoProyecto: validatedData.objetivoProyecto,
      visionProducto: validatedData.visionProducto,
      porcentajeAvance: 0,
    };
    const scopedProjectData = applyTenantScope(projectData, {
      tenantId: tenantAccess.context!.tenantId,
      productId: tenantAccess.context!.productId,
    });

    // Solo incluir metodoGestion si el schema lo soporta (adm-proyectos y gestion-adm legacy)
    if (isScrum || tenant.appType === "gestion-adm") {
      projectData.metodoGestion = effectiveMetodoGestion;
    }

    // Crear proyecto en la BD
    const nuevoProyecto = await (tenantPrisma as any).proyecto.create({
      data: scopedProjectData,
    });

    // Si es Scrum (adm-proyectos), crear equipo inicial y Sprint 0
    if (isScrum) {
      try {
        // Crear equipo de desarrollo
        await (tenantPrisma as any).equipoProyecto.create({
          data: {
            proyectoId: nuevoProyecto.id,
            nombre: "Equipo de Desarrollo",
            tipoEquipo: "DESARROLLO",
            descripcion: "Equipo principal del proyecto",
          },
        });

        // Crear Sprint 0
        await (tenantPrisma as any).sprint.create({
          data: {
            proyectoId: nuevoProyecto.id,
            numero: 0,
            nombre: "Sprint 0 - Configuración",
            objetivo:
              "Configurar el proyecto, definir roles, crear artefactos iniciales y alinear al equipo.",
            esSprint0: true,
            duracionSemanas: 1,
            fechaInicio: new Date(),
            fechaFin: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            estado: "PLANIFICADO",
          },
        });
      } catch (scrumError) {
        logger.warn(
          {
            error: scrumError instanceof Error ? scrumError.message : String(scrumError),
            proyectoId: nuevoProyecto.id,
          },
          "Error creating Scrum artifacts for project (non-critical)"
        );
      }
    }

    logger.info(
      { proyectoId: nuevoProyecto.id, slug, appType: tenant.appType, effectiveMetodoGestion },
      "Proyecto creado exitosamente"
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          id: nuevoProyecto.id,
          codigo: nuevoProyecto.codigo,
          nombre: nuevoProyecto.nombre,
          descripcion: nuevoProyecto.descripcion,
          metodoGestion: effectiveMetodoGestion,
          estado: nuevoProyecto.estado,
          prioridad: nuevoProyecto.prioridad,
          fechaInicio: nuevoProyecto.fechaInicio?.toISOString().split("T")[0],
          fechaFinEstimada: nuevoProyecto.fechaFinEstimada?.toISOString().split("T")[0],
          porcentajeAvance: nuevoProyecto.porcentajeAvance,
          clienteNombre: nuevoProyecto.clienteNombre,
          createdAt: nuevoProyecto.createdAt?.toISOString(),
        },
        message: isScrum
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
