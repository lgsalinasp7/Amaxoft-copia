/**
 * API para gestión de un tipo de aplicación específico
 *
 * GET  /api/admin/roles/[appTypeId] - Obtener detalle del tipo de app
 * PUT  /api/admin/roles/[appTypeId] - Actualizar tipo de app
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
 * GET - Obtener detalle del tipo de app
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { appTypeId } = await params;

    const appType = await roleManagementService.getAppTypeById(appTypeId);

    if (!appType) {
      return NextResponse.json(
        { success: false, error: "Tipo de app no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: appType,
    });
  } catch (error) {
    logger.error({ error }, "Error fetching app type");
    return handleApiError(error);
  }
}

/**
 * PUT - Actualizar tipo de app
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { appTypeId } = await params;
    const body = await request.json();
    const { name, description, isActive } = body;

    const result = await roleManagementService.updateAppType(appTypeId, {
      name,
      description,
      isActive,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    logger.error({ error }, "Error updating app type");
    return handleApiError(error);
  }
}
