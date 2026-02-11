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

/**
 * @swagger
 * /api/tenants/{id}/impersonate:
 *   post:
 *     summary: Impersonar usuario de un tenant
 *     description: |
 *       Genera un token de impersonación para que un administrador pueda acceder
 *       al sistema como si fuera un usuario del tenant. El tenant debe estar activo.
 *       Se registra el acceso para auditoría.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tenant a impersonar
 *     responses:
 *       200:
 *         description: Token de impersonación generado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                       description: Token JWT de impersonación
 *                     redirectUrl:
 *                       type: string
 *                       description: URL de redirección al tenant
 *                     tenantSlug:
 *                       type: string
 *                       description: Slug del tenant
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *                       description: Fecha de expiración del token
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado - Rol insuficiente
 *       404:
 *         description: Tenant no encontrado
 *       409:
 *         description: El tenant no está activo
 */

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
