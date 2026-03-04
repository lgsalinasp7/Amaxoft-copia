/**
 * API de Sprints del Tenant
 *
 * GET  - Lista todos los sprints de todos los proyectos
 * POST - Crea un nuevo sprint
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Lista sprints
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
    const limit = parseInt(searchParams.get("limit") || "50");

    // Construir filtros
    const where: Record<string, unknown> = {};
    if (proyectoId) where.proyectoId = proyectoId;
    if (estado) where.estado = estado;

    // Consultar sprints
    const sprints = await (tenantPrisma as any).sprint.findMany({
      where,
      include: {
        proyecto: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
      orderBy: [{ fechaInicio: "desc" }, { numero: "desc" }],
      take: limit,
    });

    return NextResponse.json({
      success: true,
      data: sprints,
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

    // Verificar que no exista otro sprint con el mismo número en el proyecto
    const existeSprint = await (tenantPrisma as any).sprint.findUnique({
      where: {
        proyectoId_numero: {
          proyectoId: body.proyectoId,
          numero: body.numero,
        },
      },
    });

    if (existeSprint) {
      return NextResponse.json(
        { error: `Ya existe un sprint número ${body.numero} en este proyecto` },
        { status: 400 }
      );
    }

    const nuevoSprint = await (tenantPrisma as any).sprint.create({
      data: {
        proyectoId: body.proyectoId,
        numero: body.numero,
        nombre: body.nombre,
        objetivo: body.objetivo,
        esSprint0: body.esSprint0 || false,
        duracionSemanas: body.duracionSemanas || 2,
        fechaInicio: new Date(body.fechaInicio),
        fechaFin: new Date(body.fechaFin),
        estado: body.estado || "PLANIFICADO",
        velocidadPlanificada: body.velocidadPlanificada,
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
        data: nuevoSprint,
        message: "Sprint creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando sprint"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
