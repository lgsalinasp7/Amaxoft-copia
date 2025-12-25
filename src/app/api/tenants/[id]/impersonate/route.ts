/**
 * API Route para impersonar un Tenant
 *
 * POST /api/tenants/[id]/impersonate - Generar token de impersonación
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { getTenantService } from "@/modules/tenants";
import { ImpersonationService } from "@/modules/tenants/services/impersonation.service";
import { logger } from "@/lib/logger";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const impersonationService = new ImpersonationService();

/**
 * POST /api/tenants/[id]/impersonate - Impersonar tenant
 */
export async function POST(request: NextRequest, context: RouteParams) {
  const auth = await withAuth(request, {
    requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { id: tenantId } = await context.params;
    const adminId = auth.context!.user.id;

    const tenantService = getTenantService();

    // Verificar que el tenant existe y está activo
    const tenant = await tenantService.getById(tenantId);
    if (!tenant) {
      throw createError.notFound("Tenant", ErrorCode.NOT_FOUND);
    }

    if (tenant.status !== "ACTIVE") {
      throw createError.conflict(
        `El tenant no está activo (estado: ${tenant.status})`,
        ErrorCode.DUPLICATE_ENTRY
      );
    }

    logger.info({ tenantId, adminId }, "Generando token de impersonación");

    // Generar token de impersonación
    const resultado = await impersonationService.generarToken(adminId, tenantId);

    // Registrar el acceso para auditoría
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip");
    const userAgent = request.headers.get("user-agent");
    await impersonationService.registrarAcceso(
      adminId,
      tenantId,
      ip || undefined,
      userAgent || undefined
    );

    logger.info(
      { tenantId, adminId, slug: resultado.tenantSlug },
      "Token de impersonación generado exitosamente"
    );

    return NextResponse.json({
      success: true,
      data: {
        token: resultado.token,
        redirectUrl: resultado.redirectUrl,
        tenantSlug: resultado.tenantSlug,
        expiresAt: resultado.expiresAt.toISOString(),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
