/**
 * API de Equipos del Proyecto
 *
 * GET  - Lista todos los equipos del proyecto
 * POST - Crea un nuevo equipo
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { withTenantAccess } from "@/lib/tenant-access";

// Schema de validación para crear equipo
const createEquipoSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido").max(100),
  descripcion: z.string().optional(),
  tipoEquipo: z
    .enum(["ADMINISTRATIVO", "TECNICO", "DESARROLLO", "ASESORES", "CONTRATISTAS"])
    .default("DESARROLLO"),
});

// Schema para agregar miembro
const addMiembroSchema = z.object({
  usuarioId: z.string().min(1, "El usuario es requerido"),
  rolScrum: z
    .enum(["PRODUCT_OWNER", "SCRUM_MASTER", "DEVELOPER", "STAKEHOLDER"])
    .default("DEVELOPER"),
  dedicacion: z.number().min(0).max(100).default(100),
  emailContacto: z.email().optional(),
  telefonoContacto: z.string().optional(),
});

// GET - Lista equipos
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

    // TODO: Conectar a la BD del tenant y obtener equipos
    const equipos = [
      {
        id: "equipo-1",
        nombre: "Equipo de Desarrollo",
        descripcion: "Equipo principal de desarrollo del proyecto",
        tipoEquipo: "DESARROLLO",
        miembros: [
          {
            id: "miembro-1",
            usuarioId: "u1",
            usuario: {
              id: "u1",
              nombre: "Juan Pérez",
              email: "juan@empresa.com",
              cargo: "Desarrollador Senior",
            },
            rolScrum: "SCRUM_MASTER",
            dedicacion: 100,
            activo: true,
          },
          {
            id: "miembro-2",
            usuarioId: "u2",
            usuario: {
              id: "u2",
              nombre: "María García",
              email: "maria@empresa.com",
              cargo: "Product Owner",
            },
            rolScrum: "PRODUCT_OWNER",
            dedicacion: 50,
            activo: true,
          },
          {
            id: "miembro-3",
            usuarioId: "u3",
            usuario: {
              id: "u3",
              nombre: "Carlos López",
              email: "carlos@empresa.com",
              cargo: "Desarrollador",
            },
            rolScrum: "DEVELOPER",
            dedicacion: 100,
            activo: true,
          },
          {
            id: "miembro-4",
            usuarioId: "u4",
            usuario: {
              id: "u4",
              nombre: "Ana Martínez",
              email: "ana@empresa.com",
              cargo: "Desarrolladora",
            },
            rolScrum: "DEVELOPER",
            dedicacion: 100,
            activo: true,
          },
        ],
      },
      {
        id: "equipo-2",
        nombre: "Equipo de QA",
        descripcion: "Equipo de aseguramiento de calidad",
        tipoEquipo: "TECNICO",
        miembros: [
          {
            id: "miembro-5",
            usuarioId: "u5",
            usuario: {
              id: "u5",
              nombre: "Pedro Sánchez",
              email: "pedro@empresa.com",
              cargo: "QA Lead",
            },
            rolScrum: "DEVELOPER",
            dedicacion: 100,
            activo: true,
          },
        ],
      },
    ];

    // Calcular capacidad
    const capacidad = {
      totalMiembros: equipos.reduce((sum, e) => sum + e.miembros.filter((m) => m.activo).length, 0),
      capacidadHorasSemana: equipos.reduce(
        (sum, e) =>
          sum +
          e.miembros.filter((m) => m.activo).reduce((s, m) => s + (40 * m.dedicacion) / 100, 0),
        0
      ),
      tieneProductOwner: equipos.some((e) =>
        e.miembros.some((m) => m.rolScrum === "PRODUCT_OWNER" && m.activo)
      ),
      tieneScrumMaster: equipos.some((e) =>
        e.miembros.some((m) => m.rolScrum === "SCRUM_MASTER" && m.activo)
      ),
      desarrolladores: equipos.reduce(
        (sum, e) => sum + e.miembros.filter((m) => m.rolScrum === "DEVELOPER" && m.activo).length,
        0
      ),
    };

    return NextResponse.json({
      success: true,
      data: equipos,
      capacidad,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo equipos"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear equipo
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
    const validatedData = createEquipoSchema.parse(body);

    // TODO: Conectar a la BD del tenant y crear equipo
    const nuevoEquipo = {
      id: `equipo-${Date.now()}`,
      ...validatedData,
      miembros: [],
      proyectoId,
      createdAt: new Date().toISOString(),
    };

    logger.info({ equipoId: nuevoEquipo.id, proyectoId, slug }, "Equipo creado exitosamente");

    return NextResponse.json(
      {
        success: true,
        data: nuevoEquipo,
        message: "Equipo creado exitosamente",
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
      "Error creando equipo"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
