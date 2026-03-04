/**
 * API de Recursos Materiales del Tenant
 *
 * GET  - Lista todos los materiales del tenant
 * POST - Crea un nuevo material
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Lista materiales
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

    // TODO: Conectar a la BD del tenant y obtener materiales reales
    const materiales: unknown[] = [];

    return NextResponse.json({
      success: true,
      data: materiales,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo materiales"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear material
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

    // TODO: Conectar a la BD del tenant y crear el material

    const nuevoMaterial = {
      id: `material-${Date.now()}`,
      ...body,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json(
      {
        success: true,
        data: nuevoMaterial,
        message: "Material creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando material"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
