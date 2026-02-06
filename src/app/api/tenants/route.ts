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
