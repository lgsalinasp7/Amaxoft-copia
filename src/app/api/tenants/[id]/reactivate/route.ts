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

/**
 * @swagger
 * /api/tenants/{id}/reactivate:
 *   post:
 *     summary: Reactivar tenant suspendido
 *     description: Reactiva un tenant que se encuentra en estado SUSPENDED, restaurando su acceso. Requiere roles de administración.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tenant a reactivar
 *     responses:
 *       200:
 *         description: Tenant reactivado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado - Rol insuficiente
 *       404:
 *         description: Tenant no encontrado
 *       409:
 *         description: El tenant no está suspendido
 */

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
