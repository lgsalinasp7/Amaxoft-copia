import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { accessValidationService } from "@/modules/tenant-auth/services/access-validation.service";
import { resolveTenantApiContext } from "@/lib/api-context";

interface TenantAccessOptions {
  requiredTenantRoles?: string[];
}

export interface TenantAccessContext {
  userId: string;
  userEmail: string;
  userRole: string;
  tenantId: string;
  tenantSlug: string;
  tenantRole: string;
  appType: string;
  productId: string | null;
}

interface TenantAccessResult {
  success: boolean;
  context?: TenantAccessContext;
  response?: NextResponse;
}

export async function withTenantAccess(
  request: NextRequest,
  params: { slug?: string },
  options: TenantAccessOptions = {}
): Promise<TenantAccessResult> {
  const authResult = await withAuth(request);
  if (!authResult.success || !authResult.context) {
    return { success: false, response: authResult.response };
  }

  const tenantContext = await resolveTenantApiContext(request, params as Record<string, string>);
  const tenantSlug = params.slug || tenantContext.tenantSlug;
  if (!tenantSlug) {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, error: "Tenant slug requerido" },
        { status: 400 }
      ),
    };
  }

  const tenant = await tenantRepository.findTenantIsolationBySlug(tenantSlug);
  if (!tenant || tenant.status !== "ACTIVE") {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, error: "Tenant no encontrado o inactivo" },
        { status: 404 }
      ),
    };
  }

  const access = await accessValidationService.validateAccess(
    authResult.context.user.id,
    tenant.id
  );
  if (!access.hasAccess || !access.access) {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, error: access.reason || "Sin acceso al tenant" },
        { status: 403 }
      ),
    };
  }

  if (
    options.requiredTenantRoles &&
    options.requiredTenantRoles.length > 0 &&
    !options.requiredTenantRoles.includes(access.access.rolTenant)
  ) {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, error: "Rol de tenant insuficiente" },
        { status: 403 }
      ),
    };
  }

  return {
    success: true,
    context: {
      userId: authResult.context.user.id,
      userEmail: authResult.context.user.email,
      userRole: authResult.context.user.role,
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      tenantRole: access.access.rolTenant,
      appType: tenant.appType,
      productId: tenant.productId,
    },
  };
}

export interface TenantScopedData {
  tenantId?: string;
  productId?: string | null;
}

export function applyTenantScope<T extends Record<string, unknown>>(
  data: T,
  scope: TenantScopedData
): T & TenantScopedData {
  const isLogicalIsolationEnabled = process.env.TENANT_LOGICAL_ISOLATION_ENABLED === "true";
  if (!isLogicalIsolationEnabled || !scope.tenantId) {
    return data;
  }

  const scopedData: T & TenantScopedData = {
    ...data,
    tenantId: scope.tenantId,
  };

  if (scope.productId) {
    scopedData.productId = scope.productId;
  }

  return scopedData;
}

export function buildTenantScopedWhere(
  where: Record<string, unknown>,
  scope: TenantScopedData
): Record<string, unknown> {
  const isLogicalIsolationEnabled = process.env.TENANT_LOGICAL_ISOLATION_ENABLED === "true";
  if (!isLogicalIsolationEnabled || !scope.tenantId) {
    return where;
  }

  const scopedWhere: Record<string, unknown> = {
    ...where,
    tenantId: scope.tenantId,
  };

  if (scope.productId) {
    scopedWhere.productId = scope.productId;
  }

  return scopedWhere;
}
