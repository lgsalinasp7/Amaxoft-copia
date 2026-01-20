/**
 * API Routes para gestión de accesos de un tenant
 *
 * GET /api/tenant-auth/access?tenantId=xxx - Listar usuarios del tenant
 * POST /api/tenant-auth/access - Otorgar acceso directo
 * DELETE /api/tenant-auth/access - Revocar acceso
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import type { UserRole } from "@/types/auth-extended";
import {
  tenantAccessRepository,
  accessValidationService,
  grantAccessUseCase,
  revokeAccessUseCase,
} from "@/modules/tenant-auth";
import { prismaMain } from "@/infrastructure/database/prisma-main";
import { logger } from "@/infrastructure/logging";

// Roles de la plataforma Amaxoft que tienen acceso administrativo a todos los tenants
const PLATFORM_ADMIN_ROLES: UserRole[] = ["ADM1", "ADM2", "CEO1", "CEOM", "CEO2", "CEO3"];

/**
 * GET - Listar usuarios con acceso al tenant
 */
export async function GET(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get("tenantId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || undefined;
    const isActive = searchParams.get("isActive");

    if (!tenantId) {
      throw createError.validation("tenantId es requerido", ErrorCode.INVALID_INPUT);
    }

    const userId = auth.context!.user.id;
    const userRole = auth.context!.user.role;

    // Los admins de la plataforma Amaxoft tienen acceso a todos los tenants
    const isPlatformAdmin = PLATFORM_ADMIN_ROLES.includes(userRole);

    if (!isPlatformAdmin) {
      // Para usuarios normales, verificar acceso específico al tenant
      const access = await accessValidationService.getFullAccess(userId, tenantId);

      if (!access) {
        throw createError.forbidden(
          "No tienes acceso a este tenant",
          ErrorCode.INSUFFICIENT_PERMISSIONS
        );
      }
    }

    logger.debug({ tenantId, page, limit, isPlatformAdmin }, "Fetching tenant users");

    const result = await tenantAccessRepository.findUsersByTenant(tenantId, {
      page,
      limit,
      search,
      isActive: isActive !== null ? isActive === "true" : undefined,
    });

    return NextResponse.json({
      success: true,
      data: result.data.map((acc) => ({
        userId: acc.user.id,
        email: acc.user.email,
        name: acc.user.name,
        rolTenant: acc.rolTenant,
        appRoleId: acc.appRoleId,
        appRole: acc.appRole,
        isActive: acc.isActive,
        lastAccessAt: acc.lastAccessAt,
        mustChangePassword: acc.mustChangePassword,
        invitedAt: acc.invitedAt,
        acceptedAt: acc.acceptedAt,
      })),
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST - Otorgar acceso directo a un usuario existente
 */
export async function POST(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { tenantId, targetUserId, rolTenant, mustChangePassword } = body;

    if (!tenantId || !targetUserId) {
      throw createError.validation(
        "tenantId y targetUserId son requeridos",
        ErrorCode.INVALID_INPUT
      );
    }

    const grantedBy = auth.context!.user.id;
    const userRole = auth.context!.user.role;
    const isPlatformAdmin = PLATFORM_ADMIN_ROLES.includes(userRole);

    // Obtener slug del tenant
    const tenant = await prismaMain.tenant.findUnique({
      where: { id: tenantId },
      select: { slug: true },
    });

    if (!tenant) {
      throw createError.notFound("Tenant no encontrado", ErrorCode.NOT_FOUND);
    }

    logger.debug(
      { tenantId, targetUserId, rolTenant, grantedBy, isPlatformAdmin },
      "Granting access"
    );

    const result = await grantAccessUseCase.execute({
      grantedBy,
      targetUserId,
      tenantId,
      tenantSlug: tenant.slug,
      rolTenant: rolTenant || "COLABORADOR",
      mustChangePassword: mustChangePassword ?? true,
      isPlatformAdmin,
    });

    if (!result.success) {
      throw createError.validation(
        result.error || "Error al otorgar acceso",
        ErrorCode.INVALID_INPUT
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        wasReactivated: result.wasReactivated,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * PUT - Actualizar rol de un usuario
 */
export async function PUT(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { tenantId, targetUserId, rolTenant, appRoleId } = body;

    if (!tenantId || !targetUserId) {
      throw createError.validation(
        "tenantId y targetUserId son requeridos",
        ErrorCode.INVALID_INPUT
      );
    }

    const updatedBy = auth.context!.user.id;
    const userRole = auth.context!.user.role;
    const isPlatformAdmin = PLATFORM_ADMIN_ROLES.includes(userRole);

    // Verificar permisos
    if (!isPlatformAdmin) {
      const access = await accessValidationService.getFullAccess(updatedBy, tenantId);
      if (!access) {
        throw createError.forbidden(
          "No tienes acceso a este tenant",
          ErrorCode.INSUFFICIENT_PERMISSIONS
        );
      }

      const adminRoles = ["ADM1", "ADM2", "CEO1", "PROPIETARIO", "ADMIN"];
      if (!adminRoles.includes(access.rolTenant)) {
        throw createError.forbidden(
          "No tienes permisos para cambiar roles",
          ErrorCode.INSUFFICIENT_PERMISSIONS
        );
      }
    }

    // No permitir cambiar el rol del propietario
    const targetAccess = await tenantAccessRepository.findByUserAndTenant(targetUserId, tenantId);
    if (targetAccess?.rolTenant === "PROPIETARIO") {
      throw createError.validation(
        "No se puede cambiar el rol del propietario",
        ErrorCode.INVALID_INPUT
      );
    }

    logger.debug(
      { tenantId, targetUserId, rolTenant, appRoleId, updatedBy },
      "Updating user role"
    );

    // Actualizar el acceso
    const updated = await tenantAccessRepository.update(targetUserId, tenantId, {
      rolTenant: rolTenant || targetAccess?.rolTenant,
      appRoleId: appRoleId || null,
    });

    return NextResponse.json({
      success: true,
      data: {
        userId: updated.user.id,
        rolTenant: updated.rolTenant,
        appRoleId: updated.appRoleId,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * DELETE - Revocar acceso de un usuario
 */
export async function DELETE(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { tenantId, targetUserId, reason } = body;

    if (!tenantId || !targetUserId) {
      throw createError.validation(
        "tenantId y targetUserId son requeridos",
        ErrorCode.INVALID_INPUT
      );
    }

    const revokedBy = auth.context!.user.id;
    const userRole = auth.context!.user.role;
    const isPlatformAdmin = PLATFORM_ADMIN_ROLES.includes(userRole);

    // Obtener slug del tenant
    const tenant = await prismaMain.tenant.findUnique({
      where: { id: tenantId },
      select: { slug: true },
    });

    if (!tenant) {
      throw createError.notFound("Tenant no encontrado", ErrorCode.NOT_FOUND);
    }

    logger.debug({ tenantId, targetUserId, revokedBy, isPlatformAdmin }, "Revoking access");

    const result = await revokeAccessUseCase.execute({
      revokedBy,
      targetUserId,
      tenantId,
      tenantSlug: tenant.slug,
      reason,
      isPlatformAdmin,
    });

    if (!result.success) {
      throw createError.validation(
        result.error || "Error al revocar acceso",
        ErrorCode.INVALID_INPUT
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
