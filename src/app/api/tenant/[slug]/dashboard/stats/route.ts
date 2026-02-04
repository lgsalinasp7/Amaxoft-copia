/**
 * API de Estadísticas del Dashboard del Tenant
 *
 * GET - Obtiene estadísticas para el dashboard principal del tenant
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";

export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = await params;
    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // TODO: Conectar a la BD del tenant y obtener estadísticas reales
    // Por ahora, retornamos datos mock
    const stats = {
      ordenesActivas: 0,
      ordenesCompletadas: 0,
      actividadesPendientes: 0,
      actividadesVencidas: 0,
      horasRegistradasHoy: 0,
      alertasActivas: 0,
      proyectosActivos: 0,
    };

    return NextResponse.json(stats);
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo estadísticas del dashboard"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
