/**
 * API de Equipos del Tenant
 *
 * GET  - Lista todos los equipos de todos los proyectos
 * POST - Crea un nuevo equipo
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Lista equipos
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

    // Construir filtros
    const where: Record<string, unknown> = {};
    if (proyectoId) where.proyectoId = proyectoId;

    // Consultar equipos
    const equipos = await (tenantPrisma as any).equipoProyecto.findMany({
      where,
      include: {
        proyecto: {
          select: {
            id: true,
            nombre: true,
          },
        },
        miembros: {
          where: { activo: true },
          include: {
            usuario: {
              select: {
                id: true,
                nombre: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: equipos,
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

    const nuevoEquipo = await (tenantPrisma as any).equipoProyecto.create({
      data: {
        proyectoId: body.proyectoId,
        nombre: body.nombre,
        descripcion: body.descripcion,
        tipoEquipo: body.tipoEquipo || "DESARROLLO",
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
        data: nuevoEquipo,
        message: "Equipo creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando equipo"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
