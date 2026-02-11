/**
 * API Route para obtener resumen de Tenants
 *
 * GET /api/tenants/summary - Obtener estadísticas y resumen
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { withAuth } from "@/lib/middleware-modules/auth";
import { getTenantService } from "@/modules/tenants";

/**
 * @swagger
 * /api/tenants/summary:
 *   get:
 *     summary: Obtener resumen de gestión de tenants
 *     description: Retorna estadísticas y resumen general del estado de todos los tenants para el dashboard de administración. Requiere roles de administración.
 *     tags: [Gestion de Tenants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Resumen de tenants
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               description: Objeto con estadísticas y resumen de tenants
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado - Rol insuficiente
 */

/**
 * GET /api/tenants/summary - Obtener resumen de tenants
 */
export async function GET(request: NextRequest) {
  const auth = await withAuth(request, {
    requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  });

  if (!auth.success) {
    return auth.response;
  }

  try {
    const tenantService = getTenantService();
    const summary = await tenantService.getSummary();

    return NextResponse.json(summary);
  } catch (error) {
    return handleApiError(error);
  }
}
