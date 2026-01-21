/**
 * API Route para reenviar una invitación
 *
 * POST /api/tenant-auth/invitations/[invitationId]/resend - Reenviar invitación
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { invitationService, accessValidationService } from "@/modules/tenant-auth";
import { logger } from "@/infrastructure/logging";
import type { UserRole } from "@/types/auth-extended";
import { prismaMain } from "@/infrastructure/database/prisma-main";

// Roles de la plataforma Amaxoft que tienen acceso administrativo a todos los tenants
const PLATFORM_ADMIN_ROLES: UserRole[] = ["ADM1", "ADM2", "CEO1", "CEOM", "CEO2", "CEO3"];

// Roles que pueden gestionar invitaciones del tenant
const TENANT_ADMIN_ROLES = ["PROPIETARIO", "ADMIN", "ADM1", "ADM2", "CEO1"];

/**
 * POST - Reenviar una invitación (genera nuevo token y extiende expiración)
 */
export async function POST(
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

    // Obtener la invitación para verificar permisos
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
          "No tienes permisos para reenviar invitaciones",
          ErrorCode.INSUFFICIENT_PERMISSIONS
        );
      }
    }

    logger.debug({ invitationId, userId, isPlatformAdmin }, "Resending invitation");

    const result = await invitationService.resendInvitation(invitationId, userId);

    if (!result.success) {
      throw createError.validation(
        result.error || "Error al reenviar invitación",
        ErrorCode.INVALID_INPUT
      );
    }

    return NextResponse.json({
      success: true,
      message: "Invitación reenviada exitosamente",
      data: {
        id: result.invitation!.id,
        email: result.invitation!.email,
        expiresAt: result.invitation!.expiresAt,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
