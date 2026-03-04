/**
 * API Routes: Producto de Eventos Individual
 *
 * GET    /api/tenant/[slug]/productos-eventos/[id] - Obtener producto
 * PUT    /api/tenant/[slug]/productos-eventos/[id] - Actualizar producto
 * DELETE /api/tenant/[slug]/productos-eventos/[id] - Desactivar producto
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { updateProductoEventoSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { ProductoEventoService } from "@/modules/reservas/services/calculadora.service";
import { TipoComponentePlato } from "@/modules/reservas/types";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Obtener producto por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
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

    // Crear servicio
    const productoService = new ProductoEventoService(tenantPrisma as never);

    // Obtener producto
    const producto = await productoService.obtenerProducto(id);

    if (!producto) {
      return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: producto,
    });
  } catch (error) {
    logger.error({ error }, "Error obteniendo producto");
    return handleApiError(error);
  }
}

// PUT - Actualizar producto
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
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
    const parsed = updateProductoEventoSchema.parse(body);
    // Convertir tipos y null a undefined
    const data = {
      ...parsed,
      tipoComponente: parsed.tipoComponente
        ? (parsed.tipoComponente as TipoComponentePlato)
        : undefined,
      descripcion: parsed.descripcion === null ? undefined : parsed.descripcion,
    };

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const productoService = new ProductoEventoService(tenantPrisma as never);

    // Actualizar producto
    const productoActualizado = await productoService.actualizarProducto(id, data);

    return NextResponse.json({
      success: true,
      data: productoActualizado,
      message: "Producto actualizado exitosamente",
    });
  } catch (error) {
    logger.error({ error }, "Error actualizando producto");
    return handleApiError(error);
  }
}

// DELETE - Desactivar producto (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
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

    // Crear servicio
    const productoService = new ProductoEventoService(tenantPrisma as never);

    // Desactivar producto
    await productoService.desactivarProducto(id);

    return NextResponse.json({
      success: true,
      message: "Producto desactivado exitosamente",
    });
  } catch (error) {
    logger.error({ error }, "Error desactivando producto");
    return handleApiError(error);
  }
}
