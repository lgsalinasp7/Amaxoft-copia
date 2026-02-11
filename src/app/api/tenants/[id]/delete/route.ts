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

/**
 * @swagger
 * /api/tenants/{id}/delete:
 *   post:
 *     summary: Eliminar tenant permanentemente
 *     description: |
 *       Elimina un tenant de forma permanente e irreversible.
 *       Solo administradores (ADM1, ADM2) y CEOs pueden ejecutar esta acción.
 *       El tenant debe estar en estado SUSPENDED previamente.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tenant a eliminar
 *     responses:
 *       200:
 *         description: Tenant eliminado permanentemente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 deletedName:
 *                   type: string
 *                   description: Nombre del tenant eliminado
 *       400:
 *         description: El tenant debe estar suspendido antes de poder eliminarlo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                 currentStatus:
 *                   type: string
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado - Solo roles ADM y CEO
 *       404:
 *         description: Tenant no encontrado
 */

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
