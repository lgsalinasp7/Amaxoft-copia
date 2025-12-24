/**
 * API Route para obtener resumen de Tenants
 *
 * GET /api/tenants/summary - Obtener estadísticas y resumen
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { withAuth } from "@/middleware/auth";
import { TenantService, getTenantService } from "@/modules/tenants";

/**
 * GET /api/tenants/summary - Obtener resumen de tenants
 */
export const GET = withAuth(
  async () => {
    try {
      const tenantService = getTenantService();
      const summary = await tenantService.getSummary();

      return NextResponse.json(summary);
    } catch (error) {
      return handleApiError(error);
    }
  },
  { requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"] }
);

