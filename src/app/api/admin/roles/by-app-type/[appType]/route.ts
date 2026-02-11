/**
 * API para obtener roles por código de tipo de app (appType)
 * Esta API es útil para el flujo de invitación donde se tiene el appType del tenant
 *
 * GET /api/admin/roles/by-app-type/[appType] - Obtener roles disponibles para un appType
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { roleManagementService } from "@/modules/role-management";
import { logger } from "@/infrastructure/logging";

/**
 * @swagger
 * /api/admin/roles/by-app-type/{appType}:
 *   get:
 *     tags: [Admin - Roles]
 *     summary: Obtener roles disponibles por código de tipo de app
 *     description: Retorna los roles disponibles para un tipo de aplicación usando su código (appType). Excluye el rol PROPIETARIO que se asigna automáticamente al comprar. No requiere ser admin de Amaxoft, es usado por propietarios de tenant para invitaciones.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: appType
 *         required: true
 *         schema:
 *           type: string
 *         description: Código del tipo de aplicación (ej. "restaurant", "ecommerce")
 *     responses:
 *       200:
 *         description: Roles disponibles obtenidos exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     appType:
 *                       type: string
 *                       description: Código del tipo de aplicación
 *                     appTypeName:
 *                       type: string
 *                       description: Nombre del tipo de aplicación
 *                     roles:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           name:
 *                             type: string
 *                           displayName:
 *                             type: string
 *                           description:
 *                             type: string
 *                           level:
 *                             type: integer
 *                           isDefault:
 *                             type: boolean
 *                     defaultRoleId:
 *                       type: string
 *                       description: ID del rol por defecto
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Tipo de app no encontrado
 *       500:
 *         description: Error interno del servidor
 */

interface RouteParams {
  params: Promise<{ appType: string }>;
}

/**
 * GET - Obtener roles disponibles para un appType
 * No requiere ser admin de Amaxoft porque es usado por propietarios de tenant
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const { appType } = await params;

    // Obtener la configuración del tipo de app
    const appTypeConfig = await roleManagementService.getAppTypeByCode(appType);

    if (!appTypeConfig) {
      return NextResponse.json(
        { success: false, error: "Tipo de app no encontrado" },
        { status: 404 }
      );
    }

    // Obtener roles activos (excluyendo el rol PROPIETARIO que es del sistema)
    const roles = await roleManagementService.getRolesByAppType(appTypeConfig.id, true);

    // Filtrar el rol PROPIETARIO que solo se asigna al comprar
    const availableRoles = roles.filter((r) => r.name !== "PROPIETARIO");

    return NextResponse.json({
      success: true,
      data: {
        appType: appTypeConfig.appType,
        appTypeName: appTypeConfig.name,
        roles: availableRoles.map((role) => ({
          id: role.id,
          name: role.name,
          displayName: role.displayName,
          description: role.description,
          level: role.level,
          isDefault: role.isDefault,
        })),
        defaultRoleId: availableRoles.find((r) => r.isDefault)?.id || availableRoles[0]?.id,
      },
    });
  } catch (error) {
    logger.error({ error }, "Error fetching roles by app type");
    return handleApiError(error);
  }
}
