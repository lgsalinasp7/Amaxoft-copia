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
import { withTenantAccess } from "@/lib/tenant-access";

export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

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
      } else if (appType === "adm-reservas") {
        return NextResponse.json({
          reservasHoy: 0,
          reservasEsteMes: 0,
          reservasConfirmadas: 0,
          reservasCotizadas: 0,
          eventosEsteMes: 0,
          mesasEsteMes: 0,
          totalPersonasEsteMes: 0,
          tasaConfirmacion: 0,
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
              sprintsCompletados.reduce(
                (sum: number, s: Record<string, unknown>) =>
                  sum + ((s.velocidadReal as number) || 0),
                0
              ) / sprintsCompletados.length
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
    } else if (appType === "adm-reservas") {
      // Métricas para ADM Restaurante
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const finHoy = new Date();
      finHoy.setHours(23, 59, 59, 999);

      const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      const finMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0, 23, 59, 59, 999);

      const [
        reservasHoyCount,
        reservasEsteMesCount,
        reservasConfirmadasCount,
        reservasCotizadasCount,
        eventosEsteMesCount,
        mesasEsteMesCount,
        reservasConfirmadasTotal,
        reservasTotal,
      ] = await Promise.all([
        (tenantPrisma as any).reserva.count({
          where: {
            fecha: {
              gte: hoy,
              lte: finHoy,
            },
          },
        }),
        (tenantPrisma as any).reserva.count({
          where: {
            fecha: {
              gte: inicioMes,
              lte: finMes,
            },
          },
        }),
        (tenantPrisma as any).reserva.count({
          where: {
            estado: "CONFIRMADO",
            fecha: {
              gte: inicioMes,
              lte: finMes,
            },
          },
        }),
        (tenantPrisma as any).reserva.count({
          where: {
            estado: "COTIZADO",
          },
        }),
        (tenantPrisma as any).reserva.count({
          where: {
            tipoReserva: "EVENTO",
            fecha: {
              gte: inicioMes,
              lte: finMes,
            },
          },
        }),
        (tenantPrisma as any).reserva.count({
          where: {
            tipoReserva: "MESA",
            fecha: {
              gte: inicioMes,
              lte: finMes,
            },
          },
        }),
        (tenantPrisma as any).reserva.count({
          where: {
            estado: "CONFIRMADO",
          },
        }),
        (tenantPrisma as any).reserva.count({
          where: {
            estado: { in: ["COTIZADO", "CONFIRMADO", "ANTICIPO_PAGADO"] },
          },
        }),
      ]);

      // Calcular total de personas este mes
      const reservasConPersonas = await (tenantPrisma as any).reserva.findMany({
        where: {
          fecha: {
            gte: inicioMes,
            lte: finMes,
          },
        },
        select: { numeroPersonas: true },
      });

      const totalPersonasEsteMes =
        reservasConPersonas.reduce(
          (sum: number, r: Record<string, unknown>) => sum + ((r.numeroPersonas as number) || 0),
          0
        ) || 0;

      // Calcular tasa de confirmación
      const tasaConfirmacion =
        reservasTotal > 0 ? Math.round((reservasConfirmadasTotal / reservasTotal) * 100) : 0;

      return NextResponse.json({
        reservasHoy: reservasHoyCount,
        reservasEsteMes: reservasEsteMesCount,
        reservasConfirmadas: reservasConfirmadasCount,
        reservasCotizadas: reservasCotizadasCount,
        eventosEsteMes: eventosEsteMesCount,
        mesasEsteMes: mesasEsteMesCount,
        totalPersonasEsteMes,
        tasaConfirmacion,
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
