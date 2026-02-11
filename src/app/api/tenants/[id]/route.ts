/**
 * API Routes para un Tenant específico
 *
 * GET /api/tenants/[id] - Obtener tenant por ID
 * PATCH /api/tenants/[id] - Actualizar tenant
 * DELETE /api/tenants/[id] - Eliminar tenant
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { getTenantService } from "@/modules/tenants";

/**
 * @swagger
 * /api/tenants/{id}:
 *   get:
 *     summary: Obtener tenant por ID
 *     description: Retorna los datos de un tenant específico incluyendo métricas si está activo. Requiere roles de administración.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tenant
 *     responses:
 *       200:
 *         description: Datos del tenant con métricas opcionales
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 email:
 *                   type: string
 *                 status:
 *                   type: string
 *                   enum: [PENDING, ACTIVE, SUSPENDED, CANCELLED]
 *                 metrics:
 *                   type: object
 *                   nullable: true
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado - Rol insuficiente
 *       404:
 *         description: Tenant no encontrado
 *   patch:
 *     summary: Actualizar tenant
 *     description: Actualiza los datos de un tenant específico. Todos los campos son opcionales. Requiere roles de administración.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tenant
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 description: Nombre del tenant
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email del tenant
 *               nit:
 *                 type: string
 *                 description: NIT de la empresa
 *               phone:
 *                 type: string
 *                 description: Teléfono de contacto
 *               address:
 *                 type: string
 *                 description: Dirección
 *               city:
 *                 type: string
 *                 description: Ciudad
 *               logoUrl:
 *                 type: string
 *                 format: uri
 *                 description: URL del logo
 *               plan:
 *                 type: string
 *                 enum: [BASIC, PRO, ENTERPRISE]
 *                 description: Plan del tenant
 *               maxUsers:
 *                 type: integer
 *                 minimum: 1
 *                 description: Número máximo de usuarios
 *               maxOrdenes:
 *                 type: integer
 *                 minimum: 1
 *                 description: Número máximo de órdenes
 *               status:
 *                 type: string
 *                 enum: [PENDING, ACTIVE, SUSPENDED, CANCELLED]
 *                 description: Estado del tenant
 *               expiresAt:
 *                 type: string
 *                 format: date-time
 *                 description: Fecha de expiración
 *     responses:
 *       200:
 *         description: Tenant actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado - Rol insuficiente
 *       404:
 *         description: Tenant no encontrado
 *   delete:
 *     summary: Cancelar tenant
 *     description: Cancela un tenant específico. Solo CEOs pueden ejecutar esta acción.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del tenant
 *     responses:
 *       200:
 *         description: Tenant cancelado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado - Solo roles CEO
 *       404:
 *         description: Tenant no encontrado
 */

// Schema de validación para actualizar
const updateTenantSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.email().optional(),
  nit: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  logoUrl: z.url().optional(),
  plan: z.enum(["BASIC", "PRO", "ENTERPRISE"]).optional(),
  maxUsers: z.number().min(1).optional(),
  maxOrdenes: z.number().min(1).optional(),
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "CANCELLED"]).optional(),
  expiresAt: z.coerce.date().optional(),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/tenants/[id] - Obtener tenant por ID
 */
export async function GET(request: NextRequest, context: RouteParams) {
  const auth = await withAuth(request, {
    requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { id } = await context.params;

    const tenantService = getTenantService();
    const tenant = await tenantService.getById(id);

    if (!tenant) {
      throw createError.notFound("Tenant", ErrorCode.NOT_FOUND);
    }

    // Obtener métricas si está activo
    let metrics = null;
    if (tenant.status === "ACTIVE") {
      try {
        metrics = await tenantService.getMetrics(id);
      } catch {
        // Ignorar errores de métricas
      }
    }

    return NextResponse.json({ ...tenant, metrics });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * PATCH /api/tenants/[id] - Actualizar tenant
 */
export async function PATCH(request: NextRequest, context: RouteParams) {
  const auth = await withAuth(request, {
    requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    // Validar datos
    const data = updateTenantSchema.parse(body);

    const tenantService = getTenantService();

    // Verificar que el tenant existe
    const existing = await tenantService.getById(id);
    if (!existing) {
      throw createError.notFound("Tenant", ErrorCode.NOT_FOUND);
    }

    const tenant = await tenantService.update(id, data);

    return NextResponse.json(tenant);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * DELETE /api/tenants/[id] - Cancelar tenant
 */
export async function DELETE(request: NextRequest, context: RouteParams) {
  const auth = await withAuth(request, {
    requiredRoles: ["CEO1", "CEO2", "CEO3", "CEOM"], // Solo CEOs pueden eliminar
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { id } = await context.params;

    const tenantService = getTenantService();

    // Verificar que el tenant existe
    const existing = await tenantService.getById(id);
    if (!existing) {
      throw createError.notFound("Tenant", ErrorCode.NOT_FOUND);
    }

    await tenantService.cancel(id);

    return NextResponse.json({ success: true, message: "Tenant cancelado" });
  } catch (error) {
    return handleApiError(error);
  }
}
