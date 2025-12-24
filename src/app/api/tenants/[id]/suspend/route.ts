/**
 * API Route para suspender un Tenant
 *
 * POST /api/tenants/[id]/suspend - Suspender tenant (bloquear acceso)
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/middleware/auth";
import { TenantService, getTenantService } from "@/modules/tenants";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const suspendSchema = z.object({
  reason: z.string().optional(),
});

/**
 * POST /api/tenants/[id]/suspend - Suspender tenant
 */
export const POST = withAuth(
  async (request: NextRequest, context: RouteParams) => {
    try {
      const { id } = await context.params;
      
      let reason: string | undefined;
      try {
        const body = await request.json();
        const data = suspendSchema.parse(body);
        reason = data.reason;
      } catch {
        // Body vacío o inválido, continuar sin razón
      }

      const tenantService = getTenantService();

      // Verificar que el tenant existe
      const existing = await tenantService.getById(id);
      if (!existing) {
        throw createError.notFound("Tenant", ErrorCode.NOT_FOUND);
      }

      // Verificar que está activo
      if (existing.status !== "ACTIVE") {
        throw createError.conflict(
          `El tenant no está activo (estado: ${existing.status})`,
          ErrorCode.DUPLICATE_ENTRY
        );
      }

      // Suspender
      const tenant = await tenantService.suspend(id, reason);

      return NextResponse.json({
        success: true,
        message: "Tenant suspendido",
        data: tenant,
      });
    } catch (error) {
      return handleApiError(error);
    }
  },
  { requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"] }
);

