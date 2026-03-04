/**
 * API Routes: Staff
 *
 * GET /api/tenant/[slug]/staff - Listar miembros del staff
 * POST /api/tenant/[slug]/staff - Crear miembro del staff
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { createStaffMemberSchema, filterStaffSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { hash } from "bcryptjs";
import { RolTenant, CargoStaff } from "@/modules/reservas/types";
import { withTenantAccess, applyTenantScope, buildTenantScopedWhere } from "@/lib/tenant-access";

// GET - Listar miembros del staff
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

    // Parsear filtros
    const filters = filterStaffSchema.parse({
      cargo: searchParams.get("cargo") || undefined,
      rol: searchParams.get("rol") || undefined,
      activo:
        searchParams.get("activo") === "true"
          ? true
          : searchParams.get("activo") === "false"
            ? false
            : undefined,
      search: searchParams.get("search") || undefined,
    });

    logger.info({ slug, filters }, "Listando miembros del staff");

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Construir where clause
    let where: Record<string, unknown> = {};
    if (filters.cargo) where.cargo = filters.cargo;
    if (filters.rol) where.rol = filters.rol;
    if (filters.activo !== undefined) where.activo = filters.activo;

    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: "insensitive" } },
        { email: { contains: filters.search, mode: "insensitive" } },
      ];
    }
    where = buildTenantScopedWhere(where, {
      tenantId: tenantAccess.context!.tenantId,
      productId: tenantAccess.context!.productId,
    });

    // Listar staff
    const staff = await (tenantPrisma as any).usuarioTenant.findMany({
      where,
      orderBy: { nombre: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: staff,
    });
  } catch (error) {
    logger.error({ error }, "Error listando staff");
    return handleApiError(error);
  }
}

// POST - Crear miembro del staff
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
    const parsed = createStaffMemberSchema.parse(body);

    // Verificar que el email no exista
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);
    const existeEmail = await (tenantPrisma as any).usuarioTenant.findUnique({
      where: applyTenantScope(
        { email: parsed.email },
        {
          tenantId: tenantAccess.context!.tenantId,
          productId: tenantAccess.context!.productId,
        }
      ),
    });

    if (existeEmail) {
      return NextResponse.json({ error: "Ya existe un usuario con este email" }, { status: 400 });
    }

    // Hash password si se proporciona
    let passwordHash: string | undefined;
    if (parsed.password) {
      passwordHash = await hash(parsed.password, 10);
    }

    // Crear miembro del staff
    const nuevoStaff = await (tenantPrisma as any).usuarioTenant.create({
      data: applyTenantScope(
        {
          email: parsed.email,
          nombre: parsed.nombre,
          password: passwordHash,
          rol: parsed.rol as RolTenant,
          telefono: parsed.telefono || null,
          cargo: parsed.cargo ? (parsed.cargo as CargoStaff) : null,
          activo: true,
        },
        {
          tenantId: tenantAccess.context!.tenantId,
          productId: tenantAccess.context!.productId,
        }
      ),
    });

    logger.info({ slug, staffId: nuevoStaff.id }, "Miembro del staff creado");

    return NextResponse.json(
      {
        success: true,
        data: {
          ...nuevoStaff,
          password: undefined, // No devolver el password
        },
        message: "Miembro del staff creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creando miembro del staff");
    return handleApiError(error);
  }
}
