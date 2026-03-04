/**
 * API Routes: Productos de Eventos
 *
 * GET /api/tenant/[slug]/productos-eventos - Listar productos
 * POST /api/tenant/[slug]/productos-eventos - Crear producto
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { createProductoEventoSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { ProductoEventoService } from "@/modules/reservas/services/calculadora.service";
import { TipoComponentePlato } from "@/modules/reservas/types";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Listar productos de eventos
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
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

    const { searchParams } = new URL(request.url);
    const tipoComponenteParam = searchParams.get("tipoComponente");
    const soloActivos = searchParams.get("activos") !== "false";
    const agrupados = searchParams.get("agrupados") === "true";

    logger.info({ slug, tipoComponenteParam, soloActivos, agrupados }, "Listando productos");

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const productoService = new ProductoEventoService(tenantPrisma as never);

    // Listar productos
    if (agrupados) {
      const productosAgrupados = await productoService.obtenerProductosAgrupados(soloActivos);
      return NextResponse.json({
        success: true,
        data: productosAgrupados,
      });
    } else {
      const tipoComponente = tipoComponenteParam
        ? (tipoComponenteParam as TipoComponentePlato)
        : undefined;
      const productos = await productoService.listarProductosPorTipo(tipoComponente, soloActivos);
      return NextResponse.json({
        success: true,
        data: productos,
      });
    }
  } catch (error) {
    logger.error({ error }, "Error listando productos");
    return handleApiError(error);
  }
}

// POST - Crear producto de eventos
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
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

    // Validar datos
    const parsed = createProductoEventoSchema.parse(body);
    // Convertir tipos y null a undefined
    const data = {
      ...parsed,
      tipoComponente: parsed.tipoComponente as TipoComponentePlato,
      descripcion: parsed.descripcion === null ? undefined : parsed.descripcion,
    };

    logger.info({ slug, data }, "Creando producto de eventos");

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const productoService = new ProductoEventoService(tenantPrisma as never);

    // Crear producto
    const producto = await productoService.crearProducto(data);

    return NextResponse.json(
      {
        success: true,
        data: producto,
        message: "Producto creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creando producto");
    return handleApiError(error);
  }
}
