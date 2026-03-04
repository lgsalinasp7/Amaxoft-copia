/**
 * API Routes: Estadísticas de Staff
 *
 * GET /api/tenant/[slug]/staff/[id]/estadisticas - Obtener estadísticas de un miembro del staff
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Obtener estadísticas de un miembro del staff
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    if (!tenant.connectionUrl) {
      return NextResponse.json(
        { error: "Tenant no aprovisionado. Base de datos no configurada." },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const fechaInicioParam = searchParams.get("fechaInicio");
    const fechaFinParam = searchParams.get("fechaFin");

    // Calcular fechas (mes actual por defecto)
    const ahora = new Date();
    const fechaInicio = fechaInicioParam
      ? new Date(fechaInicioParam)
      : new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    const fechaFin = fechaFinParam
      ? new Date(fechaFinParam)
      : new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0, 23, 59, 59, 999);

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Verificar que el staff existe
    const staff = await (tenantPrisma as any).usuarioTenant.findUnique({
      where: { id },
    });

    if (!staff) {
      return NextResponse.json({ error: "Miembro del staff no encontrado" }, { status: 404 });
    }

    // Obtener estadísticas
    const [
      reservasCreadas,
      reservasAtendidas,
      reservasComercial,
      novedadesCreadas,
      totalPersonasAtendidas,
    ] = await Promise.all([
      // Reservas creadas por este staff
      (tenantPrisma as any).reserva.count({
        where: {
          creadaPorId: id,
          fecha: {
            gte: fechaInicio,
            lte: fechaFin,
          },
        },
      }),
      // Reservas atendidas por este staff
      (tenantPrisma as any).reserva.count({
        where: {
          atendidaPorId: id,
          fecha: {
            gte: fechaInicio,
            lte: fechaFin,
          },
        },
      }),
      // Reservas como agente comercial
      (tenantPrisma as any).reserva.count({
        where: {
          agenteComercialId: id,
          fecha: {
            gte: fechaInicio,
            lte: fechaFin,
          },
        },
      }),
      // Novedades creadas
      (tenantPrisma as any).novedad.count({
        where: {
          creadoPorId: id,
          createdAt: {
            gte: fechaInicio,
            lte: fechaFin,
          },
        },
      }),
      // Total de personas atendidas
      (tenantPrisma as any).reserva.aggregate({
        where: {
          atendidaPorId: id,
          fecha: {
            gte: fechaInicio,
            lte: fechaFin,
          },
        },
        _sum: {
          numeroPersonas: true,
        },
      }),
    ]);

    const estadisticas = {
      periodo: {
        fechaInicio,
        fechaFin,
      },
      reservasCreadas,
      reservasAtendidas,
      reservasComercial,
      novedadesCreadas,
      totalPersonasAtendidas: totalPersonasAtendidas._sum.numeroPersonas || 0,
      promedioPersonasPorReserva:
        reservasAtendidas > 0
          ? Math.round((totalPersonasAtendidas._sum.numeroPersonas || 0) / reservasAtendidas)
          : 0,
    };

    return NextResponse.json({
      success: true,
      data: estadisticas,
    });
  } catch (error) {
    logger.error({ error }, "Error obteniendo estadísticas del staff");
    return handleApiError(error);
  }
}
