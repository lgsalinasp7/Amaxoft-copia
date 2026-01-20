/**
 * API Route para obtener los tenants accesibles por el usuario
 *
 * GET /api/tenant-auth/my-tenants - Listar tenants del usuario
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { withAuth } from "@/lib/middleware-modules/auth";
import { tenantSessionService } from "@/modules/tenant-auth";
import { logger } from "@/infrastructure/logging";

export async function GET(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const userId = auth.context!.user.id;

    logger.debug({ userId }, "Fetching user tenants");

    const tenants = await tenantSessionService.getAccessibleTenants(userId);

    return NextResponse.json({
      success: true,
      data: tenants.map((access) => ({
        tenantId: access.tenant.id,
        tenantSlug: access.tenant.slug,
        tenantName: access.tenant.name,
        tenantStatus: access.tenant.status,
        appType: access.tenant.appType,
        rolTenant: access.rolTenant,
        lastAccessAt: access.lastAccessAt,
        mustChangePassword: access.mustChangePassword,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
