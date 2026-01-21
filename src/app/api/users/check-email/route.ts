/**
 * API Route para verificar si un email ya existe
 *
 * GET /api/users/check-email?email=xxx - Verificar si el email existe
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { prismaMain } from "@/infrastructure/database/prisma-main";

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) {
      throw createError.validation("Email es requerido", ErrorCode.INVALID_INPUT);
    }

    const user = await prismaMain.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      select: { id: true },
    });

    return NextResponse.json({
      success: true,
      exists: !!user,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
