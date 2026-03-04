/**
 * API de Eventos Scrum del Tenant
 *
 * GET  - Lista todos los eventos Scrum
 * POST - Crea un nuevo evento Scrum
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Lista eventos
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
    const sprintId = searchParams.get("sprintId");
    const tipo = searchParams.get("tipo");
    const fechaDesde = searchParams.get("fechaDesde");
    const fechaHasta = searchParams.get("fechaHasta");

    // Construir filtros
    const where: Record<string, unknown> = {};
    if (proyectoId) where.proyectoId = proyectoId;
    if (sprintId) where.sprintId = sprintId;
    if (tipo) where.tipo = tipo;
    if (fechaDesde || fechaHasta) {
      where.fecha = {} as Record<string, unknown>;
      if (fechaDesde) (where.fecha as Record<string, unknown>).gte = new Date(fechaDesde);
      if (fechaHasta) (where.fecha as Record<string, unknown>).lte = new Date(fechaHasta);
    }

    // Consultar eventos
    const eventos = await (tenantPrisma as any).eventoScrum.findMany({
      where,
      include: {
        proyecto: {
          select: {
            id: true,
            nombre: true,
          },
        },
        sprint: {
          select: {
            id: true,
            numero: true,
            nombre: true,
          },
        },
      },
      orderBy: [{ fecha: "asc" }, { horaInicio: "asc" }],
    });

    return NextResponse.json({
      success: true,
      data: eventos,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo eventos"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear evento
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

    const nuevoEvento = await (tenantPrisma as any).eventoScrum.create({
      data: {
        proyectoId: body.proyectoId,
        sprintId: body.sprintId,
        tipo: body.tipo,
        titulo: body.titulo,
        descripcion: body.descripcion,
        fecha: new Date(body.fecha),
        horaInicio: body.horaInicio,
        horaFin: body.horaFin,
        ubicacion: body.ubicacion,
        participantesIds: body.participantesIds || [],
      },
      include: {
        proyecto: {
          select: {
            id: true,
            nombre: true,
          },
        },
        sprint: {
          select: {
            id: true,
            numero: true,
            nombre: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: nuevoEvento,
        message: "Evento creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando evento"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
