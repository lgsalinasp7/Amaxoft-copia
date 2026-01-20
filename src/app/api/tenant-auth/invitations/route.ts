/**
 * API Routes para gestión de invitaciones
 *
 * GET /api/tenant-auth/invitations - Listar invitaciones pendientes del usuario
 * POST /api/tenant-auth/invitations - Crear nueva invitación
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { invitationService, accessValidationService } from "@/modules/tenant-auth";
import { logger } from "@/infrastructure/logging";

/**
 * GET - Obtener invitaciones pendientes para el usuario actual
 */
export async function GET(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const email = auth.context!.user.email;

    logger.debug({ email }, "Fetching pending invitations");

    const invitations = await invitationService.getPendingInvitationsForUser(email);

    return NextResponse.json({
      success: true,
      data: invitations.map((inv) => ({
        id: inv.id,
        token: inv.token,
        tenantName: inv.tenant.name,
        tenantSlug: inv.tenant.slug,
        rolTenant: inv.rolTenant,
        invitedBy: inv.invitedBy?.name || inv.invitedBy?.email,
        expiresAt: inv.expiresAt,
        createdAt: inv.createdAt,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST - Crear nueva invitación (requiere ser admin del tenant)
 */
export async function POST(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { tenantId, email, rolTenant, appRoleId } = body;

    if (!tenantId || !email) {
      throw createError.validation("tenantId y email son requeridos", ErrorCode.INVALID_INPUT);
    }

    const userId = auth.context!.user.id;

    // Verificar que el usuario tiene acceso al tenant y permisos para invitar
    const access = await accessValidationService.getFullAccess(userId, tenantId);

    if (!access) {
      throw createError.forbidden(
        "No tienes acceso a este tenant",
        ErrorCode.INSUFFICIENT_PERMISSIONS
      );
    }

    // Verificar permisos: admins o usuarios con permiso específico
    const adminRoles = ["ADM1", "ADM2", "CEO1", "PROPIETARIO", "ADMIN"];
    if (!adminRoles.includes(access.rolTenant)) {
      throw createError.forbidden(
        "No tienes permisos para invitar usuarios",
        ErrorCode.INSUFFICIENT_PERMISSIONS
      );
    }

    logger.debug({ tenantId, email, appRoleId, invitedById: userId }, "Creating invitation");

    const result = await invitationService.createInvitation({
      tenantId,
      email,
      rolTenant: rolTenant || "COLABORADOR",
      appRoleId: appRoleId || null, // Nuevo campo para rol dinámico
      invitedById: userId,
    });

    if (!result.success) {
      throw createError.validation(
        result.error || "Error al crear invitación",
        ErrorCode.INVALID_INPUT
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: result.invitation!.id,
        email: result.invitation!.email,
        rolTenant: result.invitation!.rolTenant,
        appRoleId: result.invitation!.appRoleId,
        expiresAt: result.invitation!.expiresAt,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
