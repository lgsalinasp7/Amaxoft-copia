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

/**
 * @swagger
 * /api/admin/roles/{appTypeId}/roles:
 *   get:
 *     tags: [Admin - Roles]
 *     summary: Listar roles de un tipo de aplicación
 *     description: Obtiene todos los roles asociados a un tipo de aplicación. Por defecto solo retorna roles activos.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: appTypeId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tipo de aplicación
 *       - in: query
 *         name: activeOnly
 *         schema:
 *           type: string
 *           enum: ["true", "false"]
 *           default: "true"
 *         description: Si es "false", incluye roles inactivos. Por defecto solo activos.
 *     responses:
 *       200:
 *         description: Lista de roles obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       displayName:
 *                         type: string
 *                       description:
 *                         type: string
 *                       level:
 *                         type: integer
 *                       isDefault:
 *                         type: boolean
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 *   post:
 *     tags: [Admin - Roles]
 *     summary: Crear nuevo rol para un tipo de aplicación
 *     description: Crea un nuevo rol asociado al tipo de aplicación indicado.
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
 *             required:
 *               - name
 *               - displayName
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
 *                 description: Si es el rol por defecto para nuevos usuarios
 *     responses:
 *       200:
 *         description: Rol creado exitosamente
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
 *         description: Datos inválidos o rol ya existe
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
