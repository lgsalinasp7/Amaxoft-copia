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
import { UserRole } from "@/types/auth-extended";

/**
 * @swagger
 * /api/admin/roles/{appTypeId}/roles/{roleId}:
 *   get:
 *     tags: [Admin - Roles]
 *     summary: Obtener detalle de un rol específico
 *     description: Retorna la información detallada de un rol por su ID dentro de un tipo de aplicación.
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
 *         description: Detalle del rol obtenido exitosamente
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
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     displayName:
 *                       type: string
 *                     description:
 *                       type: string
 *                     level:
 *                       type: integer
 *                     isDefault:
 *                       type: boolean
 *                     isActive:
 *                       type: boolean
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Rol no encontrado
 *       500:
 *         description: Error interno del servidor
 *   put:
 *     tags: [Admin - Roles]
 *     summary: Actualizar un rol específico
 *     description: Actualiza los datos de un rol existente (nombre, displayName, descripción, nivel, estado, etc.).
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
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nombre interno del rol
 *               displayName:
 *                 type: string
 *                 description: Nombre visible del rol
 *               description:
 *                 type: string
 *                 description: Descripción del rol
 *               level:
 *                 type: integer
 *                 description: Nivel jerárquico del rol
 *               isDefault:
 *                 type: boolean
 *                 description: Si es el rol por defecto
 *               isActive:
 *                 type: boolean
 *                 description: Estado activo/inactivo
 *     responses:
 *       200:
 *         description: Rol actualizado exitosamente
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
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 *   delete:
 *     tags: [Admin - Roles]
 *     summary: Eliminar un rol (soft delete)
 *     description: Realiza una eliminación lógica (soft delete) de un rol específico.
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
 *         description: Rol eliminado exitosamente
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
 *                   example: Rol eliminado correctamente
 *       400:
 *         description: No se puede eliminar el rol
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
      return NextResponse.json({ success: false, error: "Rol no encontrado" }, { status: 404 });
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
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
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
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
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
