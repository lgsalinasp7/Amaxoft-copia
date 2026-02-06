/**
 * API para gestión de tipos de aplicación
 *
 * GET  /api/admin/roles - Listar todos los tipos de app
 * POST /api/admin/roles - Crear nuevo tipo de app
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { roleManagementService } from "@/modules/role-management";
import { logger } from "@/infrastructure/logging";
import { UserRole } from "@/types/auth-extended";

// Roles que pueden gestionar roles (solo admins de Amaxoft)
const ADMIN_ROLES: UserRole[] = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];

/**
 * GET - Listar todos los tipos de app
 * Filtra para mostrar solo los tipos de app que están en el productRegistry y están habilitados
 */
export async function GET(request: NextRequest) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const searchParams = request.nextUrl.searchParams;
    const activeOnly = searchParams.get("activeOnly") === "true";

    // Obtener todos los tipos de app de la BD
    const allAppTypes = await roleManagementService.getAppTypes(activeOnly);

    // Importar el registry de productos para filtrar solo los activos
    const { productRegistry } = await import("@/registry");

    // Filtrar solo los tipos de app que están en el registry y están habilitados
    const enabledAppTypes = allAppTypes.filter((appType) => {
      const product = productRegistry[appType.appType];
      // Solo incluir si está en el registry Y está habilitado
      return product && product.enabled;
    });

    // Normalizar nombres usando el registry de productos
    const normalizedAppTypes = enabledAppTypes.map((appType) => {
      const product = productRegistry[appType.appType];
      return {
        ...appType,
        name: product?.name || appType.name,
        description: product?.description || appType.description || appType.appType,
      };
    });

    return NextResponse.json({
      success: true,
      data: normalizedAppTypes,
    });
  } catch (error) {
    logger.error({ error }, "Error fetching app types");
    return handleApiError(error);
  }
}

/**
 * POST - Crear nuevo tipo de app
 */
export async function POST(request: NextRequest) {
  try {
    const authResult = await withAuth(request, { requiredRoles: ADMIN_ROLES });
    if (!authResult.success) {
      return authResult.response!;
    }

    const body = await request.json();
    const { appType, name, description } = body;

    if (!appType || !name) {
      return NextResponse.json(
        { success: false, error: "appType y name son requeridos" },
        { status: 400 }
      );
    }

    const result = await roleManagementService.createAppType({
      appType,
      name,
      description,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    logger.error({ error }, "Error creating app type");
    return handleApiError(error);
  }
}
