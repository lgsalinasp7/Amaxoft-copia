/**
 * API de Impedimentos del Tenant
 *
 * GET  - Lista todos los impedimentos/bloqueos
 * POST - Crea un nuevo impedimento
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Lista impedimentos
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
    const resuelto = searchParams.get("resuelto");

    // Construir filtros
    const where: Record<string, unknown> = {};
    if (proyectoId) where.proyectoId = proyectoId;
    if (resuelto !== null) where.resuelto = resuelto === "true";

    // Consultar impedimentos
    const impedimentos = await (tenantPrisma as any).bloqueo.findMany({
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
        asignadoA: {
          select: {
            id: true,
            nombre: true,
            email: true,
          },
        },
      },
      orderBy: [{ resuelto: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      success: true,
      data: impedimentos,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo impedimentos"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear impedimento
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

    const nuevoImpedimento = await (tenantPrisma as any).bloqueo.create({
      data: {
        proyectoId: body.proyectoId,
        sprintId: body.sprintId,
        titulo: body.titulo,
        descripcion: body.descripcion,
        impacto: body.impacto || "MEDIO",
        asignadoAId: body.asignadoAId,
        resuelto: false,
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
        data: nuevoImpedimento,
        message: "Impedimento creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando impedimento"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
