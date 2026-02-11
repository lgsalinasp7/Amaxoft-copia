/**
 * API Routes para Tenants (Empresas)
 *
 * GET /api/tenants - Listar tenants con filtros
 * POST /api/tenants - Crear nuevo tenant
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getTenantService } from "@/modules/tenants";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { listQuerySchema } from "@/lib/validations/common-schemas";
import { createApiHandler } from "@/lib/api-handler";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";

/**
 * @swagger
 * /api/tenants:
 *   get:
 *     summary: Listar tenants con filtros
 *     description: Retorna una lista paginada de tenants con filtros opcionales por estado, plan y tipo de aplicación. Requiere roles de administración.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, ACTIVE, SUSPENDED, CANCELLED]
 *         description: Filtrar por estado del tenant
 *       - in: query
 *         name: plan
 *         schema:
 *           type: string
 *           enum: [BASIC, PRO, ENTERPRISE]
 *         description: Filtrar por plan del tenant
 *       - in: query
 *         name: appType
 *         schema:
 *           type: string
 *         description: Filtrar por tipo de aplicación
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Cantidad de resultados por página
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Búsqueda por texto
 *     responses:
 *       200:
 *         description: Lista paginada de tenants
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                 pagination:
 *                   type: object
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado - Rol insuficiente
 *   post:
 *     summary: Crear nuevo tenant
 *     description: Crea un nuevo tenant (empresa) en el sistema. Requiere roles de administración. Protegido con CSRF.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - name
 *               - email
 *             properties:
 *               userId:
 *                 type: string
 *                 description: ID del usuario propietario
 *               quotationId:
 *                 type: string
 *                 description: ID de la cotización asociada
 *               orderId:
 *                 type: string
 *                 description: ID de la orden asociada
 *               productId:
 *                 type: string
 *                 description: ID del producto asociado
 *               appType:
 *                 type: string
 *                 default: gestion-adm
 *                 description: Tipo de aplicación
 *               schemaPath:
 *                 type: string
 *                 description: Ruta del esquema de base de datos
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
 *               plan:
 *                 type: string
 *                 enum: [BASIC, PRO, ENTERPRISE]
 *                 description: Plan del tenant
 *     responses:
 *       201:
 *         description: Tenant creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                 message:
 *                   type: string
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado - Rol insuficiente
 */

// Schema de validación para crear tenant
const createTenantSchema = z.object({
  userId: z.string().min(1, "userId es requerido"),
  quotationId: z.string().optional(),
  orderId: z.string().optional(),
  productId: z.string().optional(),
  appType: z.string().default("gestion-adm"),
  schemaPath: z.string().optional(),
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  nit: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  plan: z.enum(["BASIC", "PRO", "ENTERPRISE"]).optional(),
});

// Schema de validación para filtros
const tenantsQuerySchema = listQuerySchema.extend({
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "CANCELLED"]).optional(),
  plan: z.enum(["BASIC", "PRO", "ENTERPRISE"]).optional(),
  appType: z.string().optional(),
});

/**
 * GET /api/tenants - Listar tenants
 */
export const GET = createApiHandler(
  {
    action: "listar_tenants",
    auth: {
      required: true,
      roles: ROLE_GROUPS.MANAGEMENT,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    querySchema: tenantsQuerySchema,
  },
  async ({ query: filters }) => {
    const tenantService = getTenantService();
    const result = await tenantService.list(filters);
    // Retornar NextResponse directamente para mantener el formato PaginatedResponse
    // sin envolver en { success: true, data: ... }
    // El frontend espera directamente { data: [...], pagination: {...} }
    return NextResponse.json(result);
  }
);

/**
 * POST /api/tenants - Crear nuevo tenant
 */
export const POST = createApiHandler(
  {
    action: "crear_tenant",
    auth: {
      required: true,
      roles: ROLE_GROUPS.MANAGEMENT,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.CREATE,
    bodySchema: createTenantSchema,
    csrf: true,
  },
  async ({ body: data }) => {
    const tenantService = getTenantService();
    const tenant = await tenantService.create(data);

    return {
      ...tenant,
      _meta: {
        status: 201,
        message: "Tenant creado exitosamente",
      },
    };
  }
);
