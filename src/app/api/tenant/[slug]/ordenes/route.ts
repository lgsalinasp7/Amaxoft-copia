/**
 * API de Órdenes de Trabajo del Tenant
 *
 * GET  - Lista todas las órdenes del tenant
 * POST - Crea una nueva orden de trabajo
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { OrdenService } from "@/modules/ordenes-trabajo/services/orden.service";
import { createOrdenSchema as ordenSchema } from "@/lib/validations/orden.schemas";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Lista órdenes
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
    const ordenService = new OrdenService(tenantPrisma, {
      tenantId: tenantAccess.context!.tenantId,
      productId: tenantAccess.context!.productId,
    });

    // Obtener filtros de query params
    const { searchParams } = new URL(request.url);
    const estadoParam = searchParams.get("estado");
    const prioridadParam = searchParams.get("prioridad");

    const filters: Record<string, unknown> = {
      estado:
        estadoParam &&
        ["PENDIENTE", "EN_PROGRESO", "PAUSADA", "COMPLETADA", "CANCELADA"].includes(estadoParam)
          ? estadoParam
          : undefined,
      prioridad:
        prioridadParam && ["BAJA", "MEDIA", "ALTA", "URGENTE"].includes(prioridadParam)
          ? prioridadParam
          : undefined,
      search: searchParams.get("search") || undefined,
      page: parseInt(searchParams.get("page") || "1"),
      limit: parseInt(searchParams.get("limit") || "20"),
      sortBy: searchParams.get("sortBy") || "fechaCreacion",
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || "desc",
    };

    // Listar órdenes usando el servicio
    const result = await ordenService.listar(filters);

    return NextResponse.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo órdenes"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear orden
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
    const validatedData = ordenSchema.parse(body);

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);
    const ordenService = new OrdenService(tenantPrisma, {
      tenantId: tenantAccess.context!.tenantId,
      productId: tenantAccess.context!.productId,
    });

    // Crear orden usando el servicio
    const nuevaOrden = await ordenService.crear({
      nombre: validatedData.titulo,
      descripcion: validatedData.descripcion,
      fechaInicio: validatedData.fechaInicio || new Date(),
      fechaFinEstimada: validatedData.fechaEntregaEstimada || new Date(),
      presupuestoEstimado: validatedData.presupuesto,
      prioridad: validatedData.prioridad || "MEDIA",
      responsableId: validatedData.responsableId,
      plantillaId: undefined, // TODO: Implementar cuando se agregue plantillas
    });

    return NextResponse.json(
      {
        success: true,
        data: nuevaOrden,
        message: "Orden creada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Datos inválidos",
          details: error.issues,
        },
        { status: 400 }
      );
    }

    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando orden"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
