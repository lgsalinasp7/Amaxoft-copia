/**
 * API de Estadísticas del Dashboard del Tenant
 *
 * GET - Obtiene estadísticas para el dashboard principal del tenant
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { prismaMain } from "@/infrastructure/database/prisma-main";

export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = await params;
    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // Obtener appType del tenant desde BD principal
    const tenantFull = await prismaMain.tenant.findUnique({
      where: { slug },
      select: { appType: true },
    });

    const appType = tenantFull?.appType || "gestion-adm";

    if (!tenant.connectionUrl) {
      // Retornar datos mock si no está aprovisionado
      if (appType === "adm-proyectos") {
        return NextResponse.json({
          proyectosActivos: 0,
          sprintsActivos: 0,
          itemsBacklog: 0,
          itemsEnSprint: 0,
          velocidadPromedio: 0,
          impedimentosActivos: 0,
          eventosHoy: 0,
          miembrosEquipo: 0,
        });
      } else {
        return NextResponse.json({
          ordenesActivas: 0,
          ordenesCompletadas: 0,
          actividadesPendientes: 0,
          actividadesVencidas: 0,
          horasRegistradasHoy: 0,
          alertasActivas: 0,
          proyectosActivos: 0,
        });
      }
    }

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    if (appType === "adm-proyectos") {
      // Métricas Scrum para ADM Proyectos
      const [
        proyectosCount,
        sprintsActivosCount,
        backlogItemsCount,
        sprintItemsCount,
        impedimentosCount,
        eventosCount,
        miembrosCount,
      ] = await Promise.all([
        (tenantPrisma as any).proyecto.count({
          where: { estado: "ACTIVO" },
        }),
        (tenantPrisma as any).sprint.count({
          where: { estado: "EN_PROGRESO" },
        }),
        (tenantPrisma as any).productBacklogItem.count({
          where: { estado: { not: "COMPLETADO" } },
        }),
        (tenantPrisma as any).sprintBacklogItem.count({
          where: {
            sprint: { estado: "EN_PROGRESO" },
          },
        }),
        (tenantPrisma as any).bloqueo.count({
          where: { resuelto: false },
        }),
        (tenantPrisma as any).eventoScrum.count({
          where: {
            fecha: {
              gte: new Date(new Date().setHours(0, 0, 0, 0)),
              lt: new Date(new Date().setHours(23, 59, 59, 999)),
            },
          },
        }),
        (tenantPrisma as any).miembroEquipo.count({
          where: { activo: true },
        }),
      ]);

      // Calcular velocidad promedio de sprints completados
      const sprintsCompletados = await (tenantPrisma as any).sprint.findMany({
        where: { estado: "COMPLETADO" },
        select: { velocidadReal: true },
        take: 10,
      });

      const velocidadPromedio =
        sprintsCompletados.length > 0
          ? Math.round(
              sprintsCompletados.reduce((sum: number, s: any) => sum + (s.velocidadReal || 0), 0) /
                sprintsCompletados.length
            )
          : 0;

      return NextResponse.json({
        proyectosActivos: proyectosCount,
        sprintsActivos: sprintsActivosCount,
        itemsBacklog: backlogItemsCount,
        itemsEnSprint: sprintItemsCount,
        velocidadPromedio,
        impedimentosActivos: impedimentosCount,
        eventosHoy: eventosCount,
        miembrosEquipo: miembrosCount,
      });
    } else {
      // Métricas tradicionales para ADM Gerencial u otros
      const [ordenesActivas, ordenesCompletadas, proyectosActivos] = await Promise.all([
        (tenantPrisma as any).ordenTrabajo.count({
          where: { estado: { in: ["PENDIENTE", "EN_PROGRESO"] } },
        }),
        (tenantPrisma as any).ordenTrabajo.count({
          where: { estado: "COMPLETADA" },
        }),
        (tenantPrisma as any).proyecto.count({
          where: { estado: "ACTIVO" },
        }),
      ]);

      return NextResponse.json({
        ordenesActivas,
        ordenesCompletadas,
        actividadesPendientes: 0, // TODO: Calcular desde Actividad
        actividadesVencidas: 0, // TODO: Calcular desde Actividad
        horasRegistradasHoy: 0, // TODO: Calcular desde RegistroHoras
        alertasActivas: 0, // TODO: Calcular desde Alerta
        proyectosActivos,
      });
    }
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo estadísticas del dashboard"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
