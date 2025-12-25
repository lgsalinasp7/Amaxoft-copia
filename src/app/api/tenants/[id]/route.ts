/**
 * API Routes para un Tenant específico
 *
 * GET /api/tenants/[id] - Obtener tenant por ID
 * PATCH /api/tenants/[id] - Actualizar tenant
 * DELETE /api/tenants/[id] - Eliminar tenant
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { getTenantService } from "@/modules/tenants";

// Schema de validación para actualizar
const updateTenantSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  nit: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  logoUrl: z.string().url().optional(),
  plan: z.enum(["BASIC", "PRO", "ENTERPRISE"]).optional(),
  maxUsers: z.number().min(1).optional(),
  maxOrdenes: z.number().min(1).optional(),
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "CANCELLED"]).optional(),
  expiresAt: z.coerce.date().optional(),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/tenants/[id] - Obtener tenant por ID
 */
export async function GET(request: NextRequest, context: RouteParams) {
  const auth = await withAuth(request, {
    requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { id } = await context.params;

    const tenantService = getTenantService();
    const tenant = await tenantService.getById(id);

    if (!tenant) {
      throw createError.notFound("Tenant", ErrorCode.NOT_FOUND);
    }

    // Obtener métricas si está activo
    let metrics = null;
    if (tenant.status === "ACTIVE") {
      try {
        metrics = await tenantService.getMetrics(id);
      } catch {
        // Ignorar errores de métricas
      }
    }

    return NextResponse.json({ ...tenant, metrics });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * PATCH /api/tenants/[id] - Actualizar tenant
 */
export async function PATCH(request: NextRequest, context: RouteParams) {
  const auth = await withAuth(request, {
    requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    // Validar datos
    const data = updateTenantSchema.parse(body);

    const tenantService = getTenantService();

    // Verificar que el tenant existe
    const existing = await tenantService.getById(id);
    if (!existing) {
      throw createError.notFound("Tenant", ErrorCode.NOT_FOUND);
    }

    const tenant = await tenantService.update(id, data);

    return NextResponse.json(tenant);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * DELETE /api/tenants/[id] - Cancelar tenant
 */
export async function DELETE(request: NextRequest, context: RouteParams) {
  const auth = await withAuth(request, {
    requiredRoles: ["CEO1", "CEO2", "CEO3", "CEOM"], // Solo CEOs pueden eliminar
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { id } = await context.params;

    const tenantService = getTenantService();

    // Verificar que el tenant existe
    const existing = await tenantService.getById(id);
    if (!existing) {
      throw createError.notFound("Tenant", ErrorCode.NOT_FOUND);
    }

    await tenantService.cancel(id);

    return NextResponse.json({ success: true, message: "Tenant cancelado" });
  } catch (error) {
    return handleApiError(error);
  }
}
