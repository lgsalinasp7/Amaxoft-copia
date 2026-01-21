/**
 * API para obtener permisos disponibles de un tipo de aplicación
 *
 * GET /api/admin/roles/[appTypeId]/permissions - Listar permisos disponibles agrupados por módulo
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { roleManagementService } from "@/modules/role-management";
import { logger } from "@/infrastructure/logging";
import { UserRole } from "@/types/auth-extended";

const ADMIN_ROLES: UserRole[] = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];

interface RouteParams {
  params: Promise<{ appTypeId: string }>;
}

/**
 * GET - Listar permisos disponibles agrupados por módulo
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { appTypeId } = await params;

    const permissionsByModule = await roleManagementService.getPermissionsByAppType(appTypeId);

    return NextResponse.json({
      success: true,
      data: permissionsByModule,
    });
  } catch (error) {
    logger.error({ error }, "Error fetching permissions");
    return handleApiError(error);
  }
}
