/**
 * API Route para aceptar invitación
 *
 * POST /api/tenant-auth/invitations/accept - Aceptar una invitación
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { acceptInvitationUseCase } from "@/modules/tenant-auth";
import { logger } from "@/infrastructure/logging";

/**
 * @swagger
 * /api/tenant-auth/invitations/accept:
 *   post:
 *     summary: Aceptar una invitación
 *     description: |
 *       Acepta una invitación a un tenant usando el token proporcionado.
 *       Si el usuario no está registrado, retorna requiresRegistration=true.
 *       Al aceptar, se otorga acceso al tenant y se genera un token de sesión.
 *     tags:
 *       - Auth Tenants
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 description: Token de invitación recibido por email
 *     responses:
 *       200:
 *         description: Invitación aceptada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     tenantSlug:
 *                       type: string
 *                     tenantName:
 *                       type: string
 *                     accessToken:
 *                       type: string
 *         headers:
 *           Set-Cookie:
 *             description: Cookie httpOnly con el refresh token del tenant
 *             schema:
 *               type: string
 *       400:
 *         description: Token inválido o requiere registro previo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 requiresRegistration:
 *                   type: boolean
 *                 email:
 *                   type: string
 *                 tenantName:
 *                   type: string
 *                 error:
 *                   type: string
 */
export async function POST(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      throw createError.validation("Token de invitación requerido", ErrorCode.INVALID_INPUT);
    }

    const userId = auth.context!.user.id;

    logger.debug({ userId, hasToken: !!token }, "Accepting invitation");

    const result = await acceptInvitationUseCase.execute({
      token,
      userId,
    });

    if (!result.success) {
      if (result.requiresRegistration) {
        return NextResponse.json(
          {
            success: false,
            requiresRegistration: true,
            email: result.email,
            tenantName: result.tenantName,
            error: result.error,
          },
          { status: 400 }
        );
      }

      throw createError.validation(
        result.error || "Error al aceptar invitación",
        ErrorCode.INVALID_INPUT
      );
    }

    const response = NextResponse.json({
      success: true,
      data: {
        tenantSlug: result.tenantSlug,
        tenantName: result.tenantName,
        accessToken: result.accessToken,
      },
    });

    // Set refresh token as httpOnly cookie
    if (result.refreshToken) {
      response.cookies.set("tenant_refresh_token", result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60, // 30 días
        path: "/",
      });
    }

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
