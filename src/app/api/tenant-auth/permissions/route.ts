/**
 * API para obtener permisos del usuario en un tenant
 * 
 * GET /api/tenant-auth/permissions?tenantId=xxx - Obtener permisos del usuario actual
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { permissionCheckService } from "@/modules/role-management";
import { logger } from "@/infrastructure/logging";

/**
 * GET - Obtener permisos del usuario actual en un tenant
 */
export async function GET(request: NextRequest) {
  try {
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const searchParams = request.nextUrl.searchParams;
    const tenantId = searchParams.get("tenantId");

    if (!tenantId) {
      return NextResponse.json(
        { success: false, error: "tenantId es requerido" },
        { status: 400 }
      );
    }

    const userId = authResult.context!.user.id;

    const permissions = await permissionCheckService.getUserPermissions(userId, tenantId);

    return NextResponse.json({
      success: true,
      data: {
        userId,
        tenantId,
        permissions,
      },
    });
  } catch (error) {
    logger.error({ error }, "Error fetching user permissions");
    return handleApiError(error);
  }
}
