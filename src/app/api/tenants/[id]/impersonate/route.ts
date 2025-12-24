/**
 * API para generar token de impersonación
 * POST /api/tenants/[id]/impersonate
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/auth";
import { impersonationService } from "@/modules/tenants/services/impersonation.service";
import { logger } from "@/lib/logger";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteParams) {
  return withAuth(
    request,
    async (req, user) => {
      const { id } = await params;

      try {
        logger.info({ tenantId: id, adminId: user.id }, "Generando token de impersonación");

        // Generar token de impersonación
        const resultado = await impersonationService.generarToken(user.id, id);

        // Registrar el acceso para auditoría
        const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip");
        const userAgent = request.headers.get("user-agent");
        await impersonationService.registrarAcceso(
          user.id,
          id,
          ip || undefined,
          userAgent || undefined
        );

        logger.info(
          { tenantId: id, adminId: user.id, slug: resultado.tenantSlug },
          "Token de impersonación generado exitosamente"
        );

        return NextResponse.json({
          success: true,
          data: {
            token: resultado.token,
            redirectUrl: resultado.redirectUrl,
            tenantSlug: resultado.tenantSlug,
            expiresAt: resultado.expiresAt.toISOString(),
          },
        });
      } catch (error) {
        logger.error({ error, tenantId: id }, "Error generando token de impersonación");

        const message = error instanceof Error ? error.message : "Error desconocido";

        return NextResponse.json(
          {
            success: false,
            error: message,
          },
          { status: 400 }
        );
      }
    },
    {
      // Solo administradores de Amaxoft pueden impersonar
      allowedRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    }
  );
}
