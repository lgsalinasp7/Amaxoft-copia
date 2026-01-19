/**
 * API Route para validar un token de invitación
 *
 * GET /api/tenant-auth/invitations/validate?token=xxx - Validar invitación
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { invitationService } from "@/modules/tenant-auth";
import { logger } from "@/infrastructure/logging";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      throw createError.validation(
        "Token de invitación requerido",
        ErrorCode.INVALID_INPUT
      );
    }

    logger.debug("Validating invitation token");

    const result = await invitationService.validateInvitation(token);

    if (!result.valid || !result.invitation) {
      return NextResponse.json(
        {
          success: false,
          valid: false,
          reason: result.reason,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      valid: true,
      data: {
        email: result.invitation.email,
        tenantName: result.invitation.tenant.name,
        tenantSlug: result.invitation.tenant.slug,
        rolTenant: result.invitation.rolTenant,
        invitedBy: result.invitation.invitedBy?.name || result.invitation.invitedBy?.email,
        expiresAt: result.invitation.expiresAt,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
