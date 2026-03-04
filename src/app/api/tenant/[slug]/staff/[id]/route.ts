/**
 * API Routes: Miembro del Staff Individual
 *
 * GET    /api/tenant/[slug]/staff/[id] - Obtener miembro del staff
 * PUT    /api/tenant/[slug]/staff/[id] - Actualizar miembro del staff
 * DELETE /api/tenant/[slug]/staff/[id] - Desactivar miembro del staff
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { updateStaffMemberSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { RolTenant, CargoStaff } from "@/modules/reservas/types";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Obtener miembro del staff por ID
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

    // Obtener miembro del staff
    const staff = await (tenantPrisma as any).usuarioTenant.findUnique({
      where: { id },
    });

    if (!staff) {
      return NextResponse.json({ error: "Miembro del staff no encontrado" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...staff,
        password: undefined, // No devolver el password
      },
    });
  } catch (error) {
    logger.error({ error }, "Error obteniendo miembro del staff");
    return handleApiError(error);
  }
}

// PUT - Actualizar miembro del staff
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
    const parsed = updateStaffMemberSchema.parse(body);

    // Convertir tipos y null a undefined
    const updateData: Record<string, unknown> = {};
    if (parsed.nombre !== undefined) updateData.nombre = parsed.nombre;
    if (parsed.rol !== undefined) updateData.rol = parsed.rol as RolTenant;
    if (parsed.telefono !== undefined) updateData.telefono = parsed.telefono || null;
    if (parsed.cargo !== undefined)
      updateData.cargo = parsed.cargo ? (parsed.cargo as CargoStaff) : null;
    if (parsed.activo !== undefined) updateData.activo = parsed.activo;

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Actualizar miembro del staff
    const staffActualizado = await (tenantPrisma as any).usuarioTenant.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: {
        ...staffActualizado,
        password: undefined, // No devolver el password
      },
      message: "Miembro del staff actualizado exitosamente",
    });
  } catch (error) {
    logger.error({ error }, "Error actualizando miembro del staff");
    return handleApiError(error);
  }
}

// DELETE - Desactivar miembro del staff (soft delete)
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

    // Desactivar miembro del staff
    await (tenantPrisma as any).usuarioTenant.update({
      where: { id },
      data: { activo: false },
    });

    return NextResponse.json({
      success: true,
      message: "Miembro del staff desactivado exitosamente",
    });
  } catch (error) {
    logger.error({ error }, "Error desactivando miembro del staff");
    return handleApiError(error);
  }
}
