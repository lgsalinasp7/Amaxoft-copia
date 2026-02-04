/**
 * API Route para Eliminación Permanente de Tenant
 *
 * POST /api/tenants/[id]/delete - Eliminar tenant permanentemente
 *
 * IMPORTANTE: Esta acción es IRREVERSIBLE.
 * Solo administradores (ADM2) y CEOs pueden ejecutarla.
 * El tenant debe estar en estado SUSPENDED previamente.
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { getTenantService } from "@/modules/tenants";
import { logger } from "@/lib/logger";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/tenants/[id]/delete - Eliminar tenant permanentemente
 *
 * Solo administradores (ADM1, ADM2) y CEOs pueden eliminar tenants.
 * El tenant debe estar SUSPENDIDO antes de poder eliminarlo.
 */
export async function POST(request: NextRequest, context: RouteParams) {
  // Solo administradores pueden eliminar tenants
  const auth = await withAuth(request, {
    requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { id } = await context.params;
    const user = auth.context?.user;

    logger.warn(
      {
        tenantId: id,
        deletedBy: user?.email,
        deletedById: user?.id,
      },
      "Solicitud de eliminación permanente de tenant"
    );

    const tenantService = getTenantService();

    // Verificar que el tenant existe
    const existing = await tenantService.getById(id);
    if (!existing) {
      throw createError.notFound("Tenant", ErrorCode.NOT_FOUND);
    }

    // Verificar que está suspendido
    if (existing.status !== "SUSPENDED") {
      return NextResponse.json(
        {
          success: false,
          error: "El tenant debe estar suspendido antes de poder eliminarlo",
          currentStatus: existing.status,
        },
        { status: 400 }
      );
    }

    // Eliminar permanentemente
    const result = await tenantService.deletePermanently(id);

    logger.warn(
      {
        tenantId: id,
        tenantName: result.deletedName,
        deletedBy: user?.email,
      },
      "Tenant eliminado permanentemente por administrador"
    );

    return NextResponse.json({
      success: true,
      message: `El tenant "${result.deletedName}" ha sido eliminado permanentemente`,
      deletedName: result.deletedName,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error en eliminación permanente de tenant"
    );
    return handleApiError(error);
  }
}
