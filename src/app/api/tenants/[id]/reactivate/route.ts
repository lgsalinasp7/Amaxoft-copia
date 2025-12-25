/**
 * API Route para reactivar un Tenant
 *
 * POST /api/tenants/[id]/reactivate - Reactivar tenant suspendido
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { getTenantService } from "@/modules/tenants";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/tenants/[id]/reactivate - Reactivar tenant
 */
export async function POST(request: NextRequest, context: RouteParams) {
  const auth = await withAuth(request, {
    requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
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

    // Verificar que está suspendido
    if (existing.status !== "SUSPENDED") {
      throw createError.conflict(
        `El tenant no está suspendido (estado: ${existing.status})`,
        ErrorCode.DUPLICATE_ENTRY
      );
    }

    // Reactivar
    const tenant = await tenantService.reactivate(id);

    return NextResponse.json({
      success: true,
      message: "Tenant reactivado",
      data: tenant,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
