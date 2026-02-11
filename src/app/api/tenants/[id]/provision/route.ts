/**
 * API Route para aprovisionar un Tenant
 *
 * POST /api/tenants/[id]/provision - Crear branch en Neon y activar tenant
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { getTenantService } from "@/modules/tenants";

/**
 * @swagger
 * /api/tenants/{id}/provision:
 *   post:
 *     summary: Aprovisionar infraestructura del tenant
 *     description: Crea el branch en Neon y activa el tenant. El tenant debe estar en estado PENDING. Requiere roles de administración.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tenant a aprovisionar
 *     responses:
 *       200:
 *         description: Tenant aprovisionado exitosamente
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
 *                   properties:
 *                     tenant:
 *                       type: object
 *                     branchName:
 *                       type: string
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado - Rol insuficiente
 *       404:
 *         description: Tenant no encontrado
 *       409:
 *         description: El tenant ya fue aprovisionado (no está en estado PENDING)
 */

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/tenants/[id]/provision - Aprovisionar tenant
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

    // Verificar que está en estado PENDING
    if (existing.status !== "PENDING") {
      throw createError.conflict(
        `El tenant ya fue aprovisionado (estado: ${existing.status})`,
        ErrorCode.DUPLICATE_ENTRY
      );
    }

    // Aprovisionar
    const result = await tenantService.provision(id);

    // TODO: Enviar email con credenciales al cliente
    // await emailService.sendTenantCredentials(result);

    return NextResponse.json({
      success: true,
      message: "Tenant aprovisionado exitosamente",
      data: {
        tenant: result.tenant,
        branchName: result.branchName,
        // No exponer connectionUrl ni credenciales en la respuesta
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
