/**
 * API Routes para acciones sobre una invitación específica
 *
 * DELETE /api/tenant-auth/invitations/[invitationId] - Cancelar invitación
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { invitationService, accessValidationService } from "@/modules/tenant-auth";
import { logger } from "@/infrastructure/logging";
import type { UserRole } from "@/types/auth-extended";
import { prismaMain } from "@/infrastructure/database/prisma-main";

/**
 * @swagger
 * /api/tenant-auth/invitations/{invitationId}:
 *   delete:
 *     summary: Cancelar o eliminar una invitación
 *     description: |
 *       Si la invitación está pendiente (PENDING), la cancela marcándola como REVOKED.
 *       Si está REVOKED o EXPIRED, la elimina físicamente.
 *       No se permite eliminar invitaciones aceptadas (ACCEPTED).
 *     tags:
 *       - Auth Tenants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: invitationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la invitación
 *     responses:
 *       200:
 *         description: Invitación cancelada o eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Invitación cancelada exitosamente
 *       400:
 *         description: Estado de invitación no válido para esta operación
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Sin permisos suficientes
 *       404:
 *         description: Invitación no encontrada
 */

// Roles de la plataforma Amaxoft que tienen acceso administrativo a todos los tenants
const PLATFORM_ADMIN_ROLES: UserRole[] = ["ADM1", "ADM2", "CEO1", "CEOM", "CEO2", "CEO3"];

// Roles que pueden gestionar invitaciones del tenant
const TENANT_ADMIN_ROLES = ["PROPIETARIO", "ADMIN", "ADM1", "ADM2", "CEO1"];

/**
 * DELETE - Cancelar una invitación
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ invitationId: string }> }
) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { invitationId } = await params;

    if (!invitationId) {
      throw createError.validation("ID de invitación requerido", ErrorCode.INVALID_INPUT);
    }

    const userId = auth.context!.user.id;
    const userRole = auth.context!.user.role;
    const isPlatformAdmin = PLATFORM_ADMIN_ROLES.includes(userRole);

    // Obtener la invitación para verificar permisos y estado
    const invitation = await prismaMain.tenantInvitation.findUnique({
      where: { id: invitationId },
      select: { tenantId: true, status: true },
    });

    if (!invitation) {
      throw createError.notFound("Invitación no encontrada", ErrorCode.NOT_FOUND);
    }

    // Verificar permisos
    if (!isPlatformAdmin) {
      const access = await accessValidationService.getFullAccess(userId, invitation.tenantId);

      if (!access) {
        throw createError.forbidden(
          "No tienes acceso a este tenant",
          ErrorCode.INSUFFICIENT_PERMISSIONS
        );
      }

      if (!TENANT_ADMIN_ROLES.includes(access.rolTenant)) {
        throw createError.forbidden(
          "No tienes permisos para gestionar invitaciones",
          ErrorCode.INSUFFICIENT_PERMISSIONS
        );
      }
    }

    // Determinar acción según el estado de la invitación
    if (invitation.status === "PENDING") {
      // Cancelar invitación pendiente (marcar como REVOKED)
      logger.debug({ invitationId, userId, isPlatformAdmin }, "Cancelling pending invitation");

      const result = await invitationService.cancelInvitation(invitationId, userId);

      if (!result.success) {
        throw createError.validation(
          result.error || "Error al cancelar invitación",
          ErrorCode.INVALID_INPUT
        );
      }

      return NextResponse.json({
        success: true,
        message: "Invitación cancelada exitosamente",
      });
    } else if (invitation.status === "REVOKED" || invitation.status === "EXPIRED") {
      // Eliminar físicamente invitaciones canceladas o expiradas
      logger.debug(
        { invitationId, userId, isPlatformAdmin, status: invitation.status },
        "Deleting revoked/expired invitation"
      );

      const result = await invitationService.deleteInvitation(invitationId, userId);

      if (!result.success) {
        throw createError.validation(
          result.error || "Error al eliminar invitación",
          ErrorCode.INVALID_INPUT
        );
      }

      return NextResponse.json({
        success: true,
        message: "Invitación eliminada exitosamente",
      });
    } else if (invitation.status === "ACCEPTED") {
      // No permitir eliminar invitaciones aceptadas
      throw createError.validation(
        "No se puede eliminar una invitación aceptada. Se mantiene en el historial.",
        ErrorCode.INVALID_INPUT
      );
    } else {
      throw createError.validation(
        "Estado de invitación no válido para esta operación",
        ErrorCode.INVALID_INPUT
      );
    }
  } catch (error) {
    return handleApiError(error);
  }
}
