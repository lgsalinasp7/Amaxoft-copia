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

/**
 * @swagger
 * /api/admin/roles/{appTypeId}/roles/{roleId}/permissions:
 *   get:
 *     tags: [Admin - Roles]
 *     summary: Obtener permisos asignados a un rol
 *     description: Retorna la lista de IDs de permisos asignados a un rol específico.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: appTypeId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tipo de aplicación
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del rol
 *     responses:
 *       200:
 *         description: Permisos del rol obtenidos exitosamente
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
 *                     roleId:
 *                       type: string
 *                     permissionIds:
 *                       type: array
 *                       items:
 *                         type: string
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 *   put:
 *     tags: [Admin - Roles]
 *     summary: Actualizar permisos de un rol
 *     description: Reemplaza todos los permisos asignados a un rol con la nueva lista de IDs de permisos proporcionada.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: appTypeId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tipo de aplicación
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del rol
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - permissionIds
 *             properties:
 *               permissionIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Lista de IDs de permisos a asignar al rol
 *     responses:
 *       200:
 *         description: Permisos actualizados exitosamente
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
 *                   example: Permisos actualizados correctamente
 *       400:
 *         description: permissionIds debe ser un array
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */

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
