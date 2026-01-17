/**
 * API Routes para Tenants (Empresas)
 *
 * GET /api/tenants - Listar tenants con filtros
 * POST /api/tenants - Crear nuevo tenant
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/error-handler";
import { withAuth } from "@/lib/middleware-modules/auth";
import { getTenantService } from "@/modules/tenants";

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
const filtersSchema = z.object({
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "CANCELLED"]).optional(),
  plan: z.enum(["BASIC", "PRO", "ENTERPRISE"]).optional(),
  appType: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});

/**
 * GET /api/tenants - Listar tenants
 */
export async function GET(request: NextRequest) {
  const auth = await withAuth(request, {
    requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(request.url);

    // Parsear filtros
    const filters = filtersSchema.parse({
      status: searchParams.get("status") || undefined,
      plan: searchParams.get("plan") || undefined,
      appType: searchParams.get("appType") || undefined,
      search: searchParams.get("search") || undefined,
      page: searchParams.get("page") || 1,
      limit: searchParams.get("limit") || 10,
    });

    const tenantService = getTenantService();
    const result = await tenantService.list(filters);

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST /api/tenants - Crear nuevo tenant
 */
export async function POST(request: NextRequest) {
  const auth = await withAuth(request, {
    requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const body = await request.json();

    // Validar datos
    const data = createTenantSchema.parse(body);

    const tenantService = getTenantService();
    const tenant = await tenantService.create(data);

    return NextResponse.json(
      {
        success: true,
        message: "Tenant creado exitosamente",
        data: tenant,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
