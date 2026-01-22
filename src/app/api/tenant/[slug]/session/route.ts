/**
 * API Route: Sesión del Tenant
 *
 * Retorna información del tenant y el rol del usuario actual en ese tenant.
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { handleApiError } from "@/lib/error-handler";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    // Autenticación requerida
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const { slug } = await params;
    const userId = authResult.context!.user.id;

    // Obtener tenant por slug
    const tenant = await prisma.tenant.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        name: true,
        status: true,
        appType: true,
        plan: true,
        logoUrl: true,
      },
    });

    if (!tenant) {
      return NextResponse.json({ success: false, error: "Tenant no encontrado" }, { status: 404 });
    }

    // Obtener acceso del usuario a este tenant con datos del usuario
    const access = await prisma.tenantUserAccess.findUnique({
      where: {
        userId_tenantId: {
          userId,
          tenantId: tenant.id,
        },
      },
      select: {
        rolTenant: true,
        isActive: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            customId: true,
            profilePhoto: true,
            image: true,
          },
        },
      },
    });

    if (!access || !access.isActive) {
      return NextResponse.json(
        { success: false, error: "No tienes acceso a este tenant" },
        { status: 401 }
      );
    }

    logger.debug({ userId, tenantSlug: slug, role: access.rolTenant }, "Tenant session retrieved");

    return NextResponse.json({
      success: true,
      tenant: {
        id: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        status: tenant.status,
        appType: tenant.appType,
        plan: tenant.plan,
        logoUrl: tenant.logoUrl,
      },
      userRole: access.rolTenant,
      user: {
        id: access.user.id,
        name: access.user.name || "Usuario",
        email: access.user.email,
        code: access.user.customId,
        profilePhoto: access.user.profilePhoto,
        image: access.user.image,
      },
    });
  } catch (error) {
    logger.error({ error }, "Error getting tenant session");
    return handleApiError(error);
  }
}
