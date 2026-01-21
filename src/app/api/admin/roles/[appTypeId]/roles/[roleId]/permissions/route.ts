/**
 * API para gestión de permisos de un rol
 *
 * GET /api/admin/roles/[appTypeId]/roles/[roleId]/permissions - Obtener permisos del rol
 * PUT /api/admin/roles/[appTypeId]/roles/[roleId]/permissions - Actualizar permisos del rol
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { roleManagementService } from "@/modules/role-management";
import { logger } from "@/infrastructure/logging";
import { UserRole } from "@/types/auth-extended";

const ADMIN_ROLES: UserRole[] = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];

interface RouteParams {
  params: Promise<{ appTypeId: string; roleId: string }>;
}

/**
 * GET - Obtener permisos asignados al rol
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { roleId } = await params;

    const permissionIds = await roleManagementService.getRolePermissionIds(roleId);

    return NextResponse.json({
      success: true,
      data: {
        roleId,
        permissionIds,
      },
    });
  } catch (error) {
    logger.error({ error }, "Error fetching role permissions");
    return handleApiError(error);
  }
}

/**
 * PUT - Actualizar permisos del rol
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { roleId } = await params;
    const body = await request.json();
    const { permissionIds } = body;

    if (!Array.isArray(permissionIds)) {
      return NextResponse.json(
        { success: false, error: "permissionIds debe ser un array" },
        { status: 400 }
      );
    }

    const result = await roleManagementService.assignPermissionsToRole(roleId, permissionIds);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Permisos actualizados correctamente",
    });
  } catch (error) {
    logger.error({ error }, "Error updating role permissions");
    return handleApiError(error);
  }
}
