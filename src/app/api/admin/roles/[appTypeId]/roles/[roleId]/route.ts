/**
 * API para gestión de un rol específico
 * 
 * GET    /api/admin/roles/[appTypeId]/roles/[roleId] - Obtener detalle del rol
 * PUT    /api/admin/roles/[appTypeId]/roles/[roleId] - Actualizar rol
 * DELETE /api/admin/roles/[appTypeId]/roles/[roleId] - Eliminar rol
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { roleManagementService } from "@/modules/role-management";
import { logger } from "@/infrastructure/logging";

const ADMIN_ROLES = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];

interface RouteParams {
  params: Promise<{ appTypeId: string; roleId: string }>;
}

/**
 * GET - Obtener detalle del rol
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { roleId } = await params;

    const role = await roleManagementService.getRoleById(roleId);

    if (!role) {
      return NextResponse.json(
        { success: false, error: "Rol no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: role,
    });
  } catch (error) {
    logger.error({ error }, "Error fetching role");
    return handleApiError(error);
  }
}

/**
 * PUT - Actualizar rol
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { roleId } = await params;
    const body = await request.json();
    const { name, displayName, description, level, isDefault, isActive } = body;

    const result = await roleManagementService.updateRole(roleId, {
      name,
      displayName,
      description,
      level,
      isDefault,
      isActive,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    logger.error({ error }, "Error updating role");
    return handleApiError(error);
  }
}

/**
 * DELETE - Eliminar rol (soft delete)
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { roleId } = await params;

    const result = await roleManagementService.deleteRole(roleId);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Rol eliminado correctamente",
    });
  } catch (error) {
    logger.error({ error }, "Error deleting role");
    return handleApiError(error);
  }
}
