/**
 * API Route para entrar a un Tenant
 *
 * POST /api/tenant-auth/enter - Crear sesión de tenant
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { enterTenantUseCase } from "@/modules/tenant-auth";
import { logger } from "@/infrastructure/logging";

export async function POST(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { tenantSlug } = body;

    if (!tenantSlug) {
      throw createError.validation("El slug del tenant es requerido");
    }

    const userId = auth.context!.user.id;
    const userAgent = request.headers.get("user-agent") || undefined;
    const ipAddress =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      undefined;

    logger.debug({ userId, tenantSlug }, "Entering tenant");

    const result = await enterTenantUseCase.execute({
      userId,
      tenantSlug,
      userAgent,
      ipAddress,
    });

    if (!result.success) {
      if (result.redirectTo) {
        return NextResponse.json(
          {
            success: false,
            error: result.error,
            redirectTo: result.redirectTo,
          },
          { status: 403 }
        );
      }

      throw createError.forbidden(
        result.error || "Acceso denegado",
        ErrorCode.INSUFFICIENT_PERMISSIONS
      );
    }

    // Configurar cookies para el tenant session
    const response = NextResponse.json({
      success: true,
      data: {
        accessToken: result.accessToken,
        session: result.session,
        redirectTo: result.redirectTo,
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
