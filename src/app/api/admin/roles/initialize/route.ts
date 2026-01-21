/**
 * API para inicializar tipos de aplicación con sus roles y permisos predefinidos
 *
 * POST /api/admin/roles/initialize - Inicializar todos los tipos de app predefinidos
 * POST /api/admin/roles/initialize?appType=xxx - Inicializar un tipo de app específico
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { roleManagementService } from "@/modules/role-management";
import { logger } from "@/infrastructure/logging";
import { UserRole } from "@/types/auth-extended";

// Solo admins de alto nivel pueden inicializar
const ADMIN_ROLES: UserRole[] = ["ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];

/**
 * POST - Inicializar tipos de app
 */
export async function POST(request: NextRequest) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const searchParams = request.nextUrl.searchParams;
    const specificAppType = searchParams.get("appType");

    if (specificAppType) {
      // Inicializar un tipo específico
      const result = await roleManagementService.initializeAppType(specificAppType);

      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 400 });
      }

      logger.info({ appType: specificAppType }, "App type initialized");

      return NextResponse.json({
        success: true,
        message: `Tipo de app "${specificAppType}" inicializado correctamente`,
      });
    } else {
      // Inicializar todos los tipos
      const result = await roleManagementService.initializeAllAppTypes();

      logger.info({ results: result.results }, "All app types initialized");

      return NextResponse.json({
        success: result.success,
        message: "Tipos de app inicializados",
        results: result.results,
      });
    }
  } catch (error) {
    logger.error({ error }, "Error initializing app types");
    return handleApiError(error);
  }
}
