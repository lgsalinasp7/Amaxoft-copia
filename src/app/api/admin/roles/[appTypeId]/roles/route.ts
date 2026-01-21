/**
 * API para gestión de roles de un tipo de aplicación
 *
 * GET  /api/admin/roles/[appTypeId]/roles - Listar roles del tipo de app
 * POST /api/admin/roles/[appTypeId]/roles - Crear nuevo rol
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
 * GET - Listar roles del tipo de app
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { appTypeId } = await params;
    const searchParams = request.nextUrl.searchParams;
    const activeOnly = searchParams.get("activeOnly") !== "false";

    const roles = await roleManagementService.getRolesByAppType(appTypeId, activeOnly);

    return NextResponse.json({
      success: true,
      data: roles,
    });
  } catch (error) {
    logger.error({ error }, "Error fetching roles");
    return handleApiError(error);
  }
}

/**
 * POST - Crear nuevo rol
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { appTypeId } = await params;
    const body = await request.json();
    const { name, displayName, description, level, isDefault } = body;

    if (!name || !displayName) {
      return NextResponse.json(
        { success: false, error: "name y displayName son requeridos" },
        { status: 400 }
      );
    }

    const result = await roleManagementService.createRole({
      appTypeId,
      name,
      displayName,
      description,
      level,
      isDefault,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    logger.error({ error }, "Error creating role");
    return handleApiError(error);
  }
}
