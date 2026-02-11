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

/**
 * @swagger
 * /api/tenant-auth/invitations/validate:
 *   get:
 *     summary: Validar token de invitación
 *     description: |
 *       Valida un token de invitación y retorna los datos de la invitación si es válido.
 *       No requiere autenticación. Útil para mostrar información antes de aceptar.
 *     tags:
 *       - Auth Tenants
 *     security: []
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Token de invitación a validar
 *     responses:
 *       200:
 *         description: Token válido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 valid:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     email:
 *                       type: string
 *                     tenantName:
 *                       type: string
 *                     tenantSlug:
 *                       type: string
 *                     rolTenant:
 *                       type: string
 *                     invitedBy:
 *                       type: string
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Token inválido o expirado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 valid:
 *                   type: boolean
 *                   example: false
 *                 reason:
 *                   type: string
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      throw createError.validation("Token de invitación requerido", ErrorCode.INVALID_INPUT);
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
