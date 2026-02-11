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

/**
 * @swagger
 * /api/admin/roles/{appTypeId}:
 *   get:
 *     tags: [Admin - Roles]
 *     summary: Obtener detalle de un tipo de aplicación
 *     description: Retorna la información detallada de un tipo de aplicación específico por su ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: appTypeId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tipo de aplicación
 *     responses:
 *       200:
 *         description: Detalle del tipo de aplicación obtenido exitosamente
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
 *                     appType:
 *                       type: string
 *                     name:
 *                       type: string
 *                     description:
 *                       type: string
 *                     isActive:
 *                       type: boolean
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Tipo de app no encontrado
 *       500:
 *         description: Error interno del servidor
 *   put:
 *     tags: [Admin - Roles]
 *     summary: Actualizar un tipo de aplicación
 *     description: Actualiza los datos de un tipo de aplicación existente (nombre, descripción, estado activo).
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: appTypeId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tipo de aplicación
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nuevo nombre del tipo de aplicación
 *               description:
 *                 type: string
 *                 description: Nueva descripción
 *               isActive:
 *                 type: boolean
 *                 description: Estado activo/inactivo
 *     responses:
 *       200:
 *         description: Tipo de aplicación actualizado exitosamente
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
 */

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
