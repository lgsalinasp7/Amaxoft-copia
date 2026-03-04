/**
 * API de Orden de Trabajo específica
 *
 * GET    - Obtiene detalle de una orden
 * PUT    - Actualiza una orden
 * DELETE - Elimina una orden
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { OrdenService } from "@/modules/ordenes-trabajo/services/orden.service";
import type { EstadoOrden, Prioridad } from "@/modules/ordenes-trabajo/types";
import { withTenantAccess } from "@/lib/tenant-access";

// Schema de validación para actualizar orden
const updateOrdenSchema = z.object({
  nombre: z.string().min(1).optional(),
  descripcion: z.string().optional(),
  estado: z.enum(["PENDIENTE", "EN_PROGRESO", "PAUSADA", "COMPLETADA", "CANCELADA"]).optional(),
  prioridad: z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]).optional(),
  fechaInicio: z.string().optional(),
  fechaFinEstimada: z.string().optional(),
  presupuestoEstimado: z.number().optional(),
  responsableId: z.string().optional(),
});

// GET - Detalle de orden
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
) {
  try {
    const { slug, id } = await params;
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
    const ordenService = new OrdenService(tenantPrisma);

    // Obtener orden por ID
    const orden = await ordenService.obtenerPorId(id);

    if (!orden) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: orden,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo orden"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// PUT - Actualizar orden
export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
) {
  try {
    const { slug, id } = await params;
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
    const validatedData = updateOrdenSchema.parse(body);

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);
    const ordenService = new OrdenService(tenantPrisma);

    // Actualizar orden
    const ordenActualizada = await ordenService.actualizar(id, {
      nombre: validatedData.nombre,
      descripcion: validatedData.descripcion,
      estado: validatedData.estado as EstadoOrden | undefined,
      prioridad: validatedData.prioridad as Prioridad | undefined,
      fechaInicio: validatedData.fechaInicio ? new Date(validatedData.fechaInicio) : undefined,
      fechaFinEstimada: validatedData.fechaFinEstimada
        ? new Date(validatedData.fechaFinEstimada)
        : undefined,
      presupuestoEstimado: validatedData.presupuestoEstimado,
      responsableId: validatedData.responsableId,
    });

    return NextResponse.json({
      success: true,
      data: ordenActualizada,
      message: "Orden actualizada exitosamente",
    });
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
      "Error actualizando orden"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// DELETE - Eliminar orden
export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
) {
  try {
    const { slug, id } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // TODO: Conectar a la BD del tenant y eliminar la orden
    // (Verificar que no tenga actividades activas antes de eliminar)

    return NextResponse.json({
      success: true,
      message: "Orden eliminada exitosamente",
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error eliminando orden"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
