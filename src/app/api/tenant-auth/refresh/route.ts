/**
 * API Route para refrescar token de tenant
 *
 * POST /api/tenant-auth/refresh - Rotar refresh token y obtener nuevo access token
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { tenantSessionService } from "@/modules/tenant-auth";
import { logger } from "@/infrastructure/logging";

export async function POST(request: NextRequest) {
  try {
    // Obtener refresh token de cookie o body
    const refreshToken =
      request.cookies.get("tenant_refresh_token")?.value ||
      (await request.json().catch(() => ({}))).refreshToken;

    if (!refreshToken) {
      throw createError.unauthorized(
        "Refresh token requerido",
        ErrorCode.INVALID_CREDENTIALS
      );
    }

    const userAgent = request.headers.get("user-agent") || undefined;
    const ipAddress =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      undefined;

    logger.debug("Refreshing tenant token");

    const result = await tenantSessionService.rotateRefreshToken(
      refreshToken,
      userAgent,
      ipAddress
    );

    if (!result) {
      // Limpiar cookie inválida
      const response = NextResponse.json(
        {
          success: false,
          error: "Sesión expirada o inválida",
        },
        { status: 401 }
      );

      response.cookies.delete("tenant_refresh_token");
      return response;
    }

    const response = NextResponse.json({
      success: true,
      data: {
        accessToken: result.accessToken,
      },
    });

    // Actualizar refresh token cookie
    response.cookies.set("tenant_refresh_token", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 días
      path: "/",
    });

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
