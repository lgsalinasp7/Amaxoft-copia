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

/**
 * @swagger
 * /api/admin/roles/initialize:
 *   post:
 *     tags: [Admin - Roles]
 *     summary: Inicializar roles y permisos predefinidos
 *     description: Inicializa todos los tipos de aplicación con sus roles y permisos predefinidos. Opcionalmente se puede inicializar un tipo de app específico mediante query param.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: appType
 *         schema:
 *           type: string
 *         description: Código del tipo de app específico a inicializar. Si no se envía, se inicializan todos.
 *     responses:
 *       200:
 *         description: Tipos de app inicializados exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Tipos de app inicializados
 *                 results:
 *                   type: object
 *                   description: Resultados de la inicialización (solo cuando se inicializan todos)
 *       400:
 *         description: Error al inicializar el tipo de app
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */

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
