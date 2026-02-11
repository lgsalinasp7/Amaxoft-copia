/**
 * API Routes para gestión de invitaciones
 *
 * GET /api/tenant-auth/invitations - Listar invitaciones
 *   - Sin parámetros: Lista invitaciones pendientes del usuario actual
 *   - Con tenantId: Lista invitaciones del tenant (requiere permisos de admin)
 * POST /api/tenant-auth/invitations - Crear nueva invitación
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { invitationService, accessValidationService } from "@/modules/tenant-auth";
import { logger } from "@/infrastructure/logging";
import type { UserRole } from "@/types/auth-extended";
import type { InvitationStatus } from "@/modules/tenant-auth/types";

/**
 * @swagger
 * /api/tenant-auth/invitations:
 *   get:
 *     summary: Listar invitaciones
 *     description: |
 *       Sin parámetros: lista invitaciones pendientes del usuario actual.
 *       Con tenantId: lista todas las invitaciones del tenant (requiere permisos de admin).
 *     tags:
 *       - Auth Tenants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: tenantId
 *         schema:
 *           type: string
 *         description: ID del tenant para listar sus invitaciones (opcional)
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, ACCEPTED, EXPIRED, REVOKED]
 *         description: Filtrar por estado de invitación
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página (solo con tenantId)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Cantidad de resultados por página (solo con tenantId)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Término de búsqueda (solo con tenantId)
 *     responses:
 *       200:
 *         description: Lista de invitaciones obtenida exitosamente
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
 *                       email:
 *                         type: string
 *                       tenantName:
 *                         type: string
 *                       tenantSlug:
 *                         type: string
 *                       rolTenant:
 *                         type: string
 *                       status:
 *                         type: string
 *                       invitedBy:
 *                         type: string
 *                       expiresAt:
 *                         type: string
 *                         format: date-time
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Sin permisos suficientes
 *   post:
 *     summary: Crear nueva invitación
 *     description: |
 *       Crea una nueva invitación para un usuario a un tenant.
 *       Requiere ser admin del tenant o admin de la plataforma Amaxoft.
 *       Si el usuario no existe, puede crearlo con createNewUser=true.
 *     tags:
 *       - Auth Tenants
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tenantId
 *               - email
 *             properties:
 *               tenantId:
 *                 type: string
 *                 description: ID del tenant
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email del usuario a invitar
 *               rolTenant:
 *                 type: string
 *                 default: COLABORADOR
 *                 description: Rol dentro del tenant
 *               appRoleId:
 *                 type: string
 *                 nullable: true
 *                 description: ID del rol de aplicación
 *               createNewUser:
 *                 type: boolean
 *                 default: false
 *                 description: Si se debe crear un usuario nuevo
 *               userName:
 *                 type: string
 *                 description: Nombre del nuevo usuario (requiere createNewUser=true)
 *               tempPassword:
 *                 type: string
 *                 description: Contraseña temporal del nuevo usuario (requiere createNewUser=true)
 *     responses:
 *       200:
 *         description: Invitación creada exitosamente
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
 *                     email:
 *                       type: string
 *                     rolTenant:
 *                       type: string
 *                     appRoleId:
 *                       type: string
 *                       nullable: true
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *                     userCreated:
 *                       type: boolean
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Sin permisos suficientes
 */

// Roles de la plataforma Amaxoft que tienen acceso administrativo a todos los tenants
const PLATFORM_ADMIN_ROLES: UserRole[] = ["ADM1", "ADM2", "CEO1", "CEOM", "CEO2", "CEO3"];

// Roles que pueden ver invitaciones del tenant
const TENANT_ADMIN_ROLES = ["PROPIETARIO", "ADMIN", "ADM1", "ADM2", "CEO1"];

/**
 * GET - Obtener invitaciones
 * - Sin tenantId: Lista invitaciones pendientes del usuario actual
 * - Con tenantId: Lista todas las invitaciones del tenant (requiere permisos)
 */
export async function GET(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get("tenantId");
    const statusParam = searchParams.get("status"); // PENDING, ACCEPTED, EXPIRED, REVOKED
    const status: InvitationStatus | undefined =
      statusParam && ["PENDING", "ACCEPTED", "EXPIRED", "REVOKED"].includes(statusParam)
        ? (statusParam as InvitationStatus)
        : undefined;

    const userId = auth.context!.user.id;
    const userRole = auth.context!.user.role;

    // Si se proporciona tenantId, listar invitaciones del tenant
    if (tenantId) {
      const isPlatformAdmin = PLATFORM_ADMIN_ROLES.includes(userRole);

      // Verificar permisos para ver invitaciones del tenant
      if (!isPlatformAdmin) {
        const access = await accessValidationService.getFullAccess(userId, tenantId);

        if (!access) {
          throw createError.forbidden(
            "No tienes acceso a este tenant",
            ErrorCode.INSUFFICIENT_PERMISSIONS
          );
        }

        if (!TENANT_ADMIN_ROLES.includes(access.rolTenant)) {
          throw createError.forbidden(
            "No tienes permisos para ver invitaciones",
            ErrorCode.INSUFFICIENT_PERMISSIONS
          );
        }
      }

      const page = parseInt(searchParams.get("page") || "1");
      const limit = parseInt(searchParams.get("limit") || "50");
      const search = searchParams.get("search") || undefined;

      logger.debug(
        { tenantId, status, page, limit, userId, isPlatformAdmin },
        "Fetching tenant invitations"
      );

      const result = await invitationService.listTenantInvitations(tenantId, {
        status: status || undefined,
        page,
        limit,
        search,
      });

      return NextResponse.json({
        success: true,
        data: result.data.map((inv) => ({
          id: inv.id,
          email: inv.email,
          tenantName: inv.tenant.name,
          tenantSlug: inv.tenant.slug,
          rolTenant: inv.rolTenant,
          appRoleId: inv.appRoleId,
          status: inv.status,
          invitedBy: inv.invitedBy?.name || inv.invitedBy?.email,
          invitedById: inv.invitedById,
          expiresAt: inv.expiresAt,
          createdAt: inv.createdAt,
          acceptedAt: inv.acceptedAt,
          acceptedById: inv.acceptedById,
        })),
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    }

    // Sin tenantId: listar invitaciones pendientes del usuario actual
    const email = auth.context!.user.email;

    logger.debug({ email }, "Fetching user pending invitations");

    const invitations = await invitationService.getPendingInvitationsForUser(email);

    return NextResponse.json({
      success: true,
      data: invitations.map((inv) => ({
        id: inv.id,
        token: inv.token,
        tenantName: inv.tenant.name,
        tenantSlug: inv.tenant.slug,
        rolTenant: inv.rolTenant,
        invitedBy: inv.invitedBy?.name || inv.invitedBy?.email,
        expiresAt: inv.expiresAt,
        createdAt: inv.createdAt,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST - Crear nueva invitación (requiere ser admin del tenant o admin de Amaxoft)
 * Si el usuario no existe, puede crearlo con createNewUser=true
 */
export async function POST(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { tenantId, email, rolTenant, appRoleId, createNewUser, userName, tempPassword } = body;

    if (!tenantId || !email) {
      throw createError.validation("tenantId y email son requeridos", ErrorCode.INVALID_INPUT);
    }

    const userId = auth.context!.user.id;
    const userRole = auth.context!.user.role;

    // Los admins de la plataforma Amaxoft tienen acceso a todos los tenants
    const isPlatformAdmin = PLATFORM_ADMIN_ROLES.includes(userRole);

    if (!isPlatformAdmin) {
      // Para usuarios normales, verificar acceso específico al tenant
      const access = await accessValidationService.getFullAccess(userId, tenantId);

      if (!access) {
        throw createError.forbidden(
          "No tienes acceso a este tenant",
          ErrorCode.INSUFFICIENT_PERMISSIONS
        );
      }

      // Verificar permisos: admins del tenant o usuarios con permiso específico
      const tenantAdminRoles = ["PROPIETARIO", "ADMIN", "ADM1", "ADM2", "CEO1"];
      if (!tenantAdminRoles.includes(access.rolTenant)) {
        throw createError.forbidden(
          "No tienes permisos para invitar usuarios",
          ErrorCode.INSUFFICIENT_PERMISSIONS
        );
      }
    }

    logger.debug(
      { tenantId, email, appRoleId, invitedById: userId, isPlatformAdmin, createNewUser },
      "Creating invitation"
    );

    const result = await invitationService.createInvitation({
      tenantId,
      email,
      rolTenant: rolTenant || "COLABORADOR",
      appRoleId: appRoleId || null,
      invitedById: userId,
      // Datos para crear usuario nuevo
      createNewUser: createNewUser || false,
      userName: createNewUser ? userName : undefined,
      tempPassword: createNewUser ? tempPassword : undefined,
    });

    if (!result.success) {
      throw createError.validation(
        result.error || "Error al crear invitación",
        ErrorCode.INVALID_INPUT
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: result.invitation!.id,
        email: result.invitation!.email,
        rolTenant: result.invitation!.rolTenant,
        appRoleId: result.invitation!.appRoleId,
        expiresAt: result.invitation!.expiresAt,
        userCreated: result.userCreated || false,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
