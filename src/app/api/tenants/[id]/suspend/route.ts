/**
 * API Route para suspender un Tenant
 *
 * POST /api/tenants/[id]/suspend - Suspender tenant (bloquear acceso)
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { getTenantService } from "@/modules/tenants";

/**
 * @swagger
 * /api/tenants/{id}/suspend:
 *   post:
 *     summary: Suspender tenant
 *     description: Suspende un tenant activo bloqueando su acceso. El tenant debe estar en estado ACTIVE. Opcionalmente se puede indicar una razón. Requiere roles de administración.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tenant a suspender
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 description: Razón de la suspensión
 *     responses:
 *       200:
 *         description: Tenant suspendido exitosamente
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
 *         description: El tenant no está activo
 */

interface RouteParams {
  params: Promise<{ id: string }>;
}

const suspendSchema = z.object({
  reason: z.string().optional(),
});

/**
 * POST /api/tenants/[id]/suspend - Suspender tenant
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

    let reason: string | undefined;
    try {
      const body = await request.json();
      const data = suspendSchema.parse(body);
      reason = data.reason;
    } catch {
      // Body vacío o inválido, continuar sin razón
    }

    const tenantService = getTenantService();

    // Verificar que el tenant existe
    const existing = await tenantService.getById(id);
    if (!existing) {
      throw createError.notFound("Tenant", ErrorCode.NOT_FOUND);
    }

    // Verificar que está activo
    if (existing.status !== "ACTIVE") {
      throw createError.conflict(
        `El tenant no está activo (estado: ${existing.status})`,
        ErrorCode.DUPLICATE_ENTRY
      );
    }

    // Suspender
    const tenant = await tenantService.suspend(id, reason);

    return NextResponse.json({
      success: true,
      message: "Tenant suspendido",
      data: tenant,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
