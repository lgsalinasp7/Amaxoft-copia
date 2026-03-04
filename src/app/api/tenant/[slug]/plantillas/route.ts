/**
 * API de Plantillas de Órdenes del Tenant
 *
 * GET  - Lista todas las plantillas del tenant
 * POST - Crea una nueva plantilla
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Lista plantillas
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

    // TODO: Conectar a la BD del tenant usando connectionUrl
    // Por ahora, retornamos datos vacíos
    const plantillas: unknown[] = [];

    return NextResponse.json({
      success: true,
      data: plantillas,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo plantillas"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear plantilla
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

    const body = await request.json();

    // TODO: Conectar a la BD del tenant y crear la plantilla

    const nuevaPlantilla = {
      id: `plantilla-${Date.now()}`,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json(
      {
        success: true,
        data: nuevaPlantilla,
        message: "Plantilla creada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando plantilla"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
