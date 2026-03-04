/**
 * API Routes: Analítica de Reservas
 *
 * GET /api/tenant/[slug]/analitica - Obtener datos analíticos de reservas
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { filterAnaliticaSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { TipoReserva } from "@/modules/reservas/types";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Obtener datos analíticos
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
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

    if (!tenant.connectionUrl) {
      return NextResponse.json(
        { error: "Tenant no aprovisionado. Base de datos no configurada." },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);

    // Parsear filtros
    const filters = filterAnaliticaSchema.parse({
      fechaInicio: searchParams.get("fechaInicio") || undefined,
      fechaFin: searchParams.get("fechaFin") || undefined,
      periodo: searchParams.get("periodo") || "mensual",
      tipoReserva: searchParams.get("tipoReserva") || undefined,
      motivoId: searchParams.get("motivoId") || undefined,
      incluirHistoricas: searchParams.get("incluirHistoricas") !== "false",
    });

    logger.info({ slug, filters }, "Obteniendo datos analíticos");

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Calcular fechas por defecto si no se proporcionan
    const ahora = new Date();
    const fechaInicio =
      filters.fechaInicio || new Date(ahora.getFullYear(), ahora.getMonth() - 5, 1);
    const fechaFin =
      filters.fechaFin || new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0, 23, 59, 59, 999);

    // Construir where clause para reservas actuales
    const whereReservas: Record<string, unknown> = {
      fecha: {
        gte: fechaInicio,
        lte: fechaFin,
      },
    };
    if (filters.tipoReserva) {
      whereReservas.tipoReserva = filters.tipoReserva as TipoReserva;
    }
    if (filters.motivoId) {
      whereReservas.motivoId = filters.motivoId;
    }

    // Construir where clause para reservas históricas
    const whereHistoricas: Record<string, unknown> = {
      fecha: {
        gte: fechaInicio,
        lte: fechaFin,
      },
    };
    if (filters.tipoReserva) {
      whereHistoricas.tipoReserva = filters.tipoReserva as TipoReserva;
    }
    if (filters.motivoId) {
      whereHistoricas.motivoId = filters.motivoId;
    }

    // Obtener datos según el periodo
    let datosAgrupados: Array<{
      periodo: string;
      totalReservas: number;
      eventos: number;
      mesas: number;
      totalPersonas: number;
      confirmadas: number;
      canceladas: number;
    }> = [];

    if (filters.periodo === "mensual") {
      // Agrupar por mes
      const meses: Record<
        string,
        {
          reservas: number;
          eventos: number;
          mesas: number;
          personas: number;
          confirmadas: number;
          canceladas: number;
        }
      > = {};

      // Reservas actuales
      const reservasActuales = await (tenantPrisma as any).reserva.findMany({
        where: whereReservas,
        select: {
          fecha: true,
          tipoReserva: true,
          numeroPersonas: true,
          estado: true,
        },
      });

      reservasActuales.forEach((r: Record<string, unknown>) => {
        const fecha = r.fecha as Date;
        const mes = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
        if (!meses[mes]) {
          meses[mes] = {
            reservas: 0,
            eventos: 0,
            mesas: 0,
            personas: 0,
            confirmadas: 0,
            canceladas: 0,
          };
        }
        meses[mes].reservas++;
        if (r.tipoReserva === "EVENTO") meses[mes].eventos++;
        if (r.tipoReserva === "MESA") meses[mes].mesas++;
        meses[mes].personas += (r.numeroPersonas as number) || 0;
        if (
          r.estado === "CONFIRMADO" ||
          r.estado === "ANTICIPO_PAGADO" ||
          r.estado === "CIERRE_TERMINACION"
        ) {
          meses[mes].confirmadas++;
        }
        if (r.estado === "CIERRE_CANCELACION") {
          meses[mes].canceladas++;
        }
      });

      // Reservas históricas si se incluyen
      if (filters.incluirHistoricas) {
        const reservasHistoricas = await (tenantPrisma as any).reservaHistorica.findMany({
          where: whereHistoricas,
          select: {
            fecha: true,
            tipoReserva: true,
            numeroPersonas: true,
            estadoFinal: true,
          },
        });

        reservasHistoricas.forEach((r: Record<string, unknown>) => {
          const fecha = r.fecha as Date;
          const mes = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
          if (!meses[mes]) {
            meses[mes] = {
              reservas: 0,
              eventos: 0,
              mesas: 0,
              personas: 0,
              confirmadas: 0,
              canceladas: 0,
            };
          }
          meses[mes].reservas++;
          if (r.tipoReserva === "EVENTO") meses[mes].eventos++;
          if (r.tipoReserva === "MESA") meses[mes].mesas++;
          meses[mes].personas += (r.numeroPersonas as number) || 0;
          if (r.estadoFinal === "EJECUTADO") {
            meses[mes].confirmadas++;
          } else {
            meses[mes].canceladas++;
          }
        });
      }

      // Convertir a array ordenado
      datosAgrupados = Object.keys(meses)
        .sort()
        .map((mes) => ({
          periodo: mes,
          totalReservas: meses[mes].reservas,
          eventos: meses[mes].eventos,
          mesas: meses[mes].mesas,
          totalPersonas: meses[mes].personas,
          confirmadas: meses[mes].confirmadas,
          canceladas: meses[mes].canceladas,
        }));
    } else if (filters.periodo === "semanal") {
      // Agrupar por semana (simplificado: usar semana del año)
      const semanas: Record<
        string,
        {
          reservas: number;
          eventos: number;
          mesas: number;
          personas: number;
          confirmadas: number;
          canceladas: number;
        }
      > = {};

      // Reservas actuales
      const reservasActuales = await (tenantPrisma as any).reserva.findMany({
        where: whereReservas,
        select: {
          fecha: true,
          tipoReserva: true,
          numeroPersonas: true,
          estado: true,
        },
      });

      reservasActuales.forEach((r: Record<string, unknown>) => {
        const fecha = new Date(r.fecha as Date);
        const inicioSemana = new Date(fecha);
        inicioSemana.setDate(fecha.getDate() - fecha.getDay());
        const semana = `${inicioSemana.getFullYear()}-W${String(Math.ceil((inicioSemana.getDate() + inicioSemana.getDay()) / 7)).padStart(2, "0")}`;
        if (!semanas[semana]) {
          semanas[semana] = {
            reservas: 0,
            eventos: 0,
            mesas: 0,
            personas: 0,
            confirmadas: 0,
            canceladas: 0,
          };
        }
        semanas[semana].reservas++;
        if (r.tipoReserva === "EVENTO") semanas[semana].eventos++;
        if (r.tipoReserva === "MESA") semanas[semana].mesas++;
        semanas[semana].personas += (r.numeroPersonas as number) || 0;
        if (
          r.estado === "CONFIRMADO" ||
          r.estado === "ANTICIPO_PAGADO" ||
          r.estado === "CIERRE_TERMINACION"
        ) {
          semanas[semana].confirmadas++;
        }
        if (r.estado === "CIERRE_CANCELACION") {
          semanas[semana].canceladas++;
        }
      });

      // Reservas históricas si se incluyen
      if (filters.incluirHistoricas) {
        const reservasHistoricas = await (tenantPrisma as any).reservaHistorica.findMany({
          where: whereHistoricas,
          select: {
            fecha: true,
            tipoReserva: true,
            numeroPersonas: true,
            estadoFinal: true,
          },
        });

        reservasHistoricas.forEach((r: Record<string, unknown>) => {
          const fecha = new Date(r.fecha as Date);
          const inicioSemana = new Date(fecha);
          inicioSemana.setDate(fecha.getDate() - fecha.getDay());
          const semanaNum = Math.ceil((inicioSemana.getDate() + inicioSemana.getDay()) / 7);
          const semana = `${inicioSemana.getFullYear()}-W${String(semanaNum).padStart(2, "0")}`;
          if (!semanas[semana]) {
            semanas[semana] = {
              reservas: 0,
              eventos: 0,
              mesas: 0,
              personas: 0,
              confirmadas: 0,
              canceladas: 0,
            };
          }
          semanas[semana].reservas++;
          if (r.tipoReserva === "EVENTO") semanas[semana].eventos++;
          if (r.tipoReserva === "MESA") semanas[semana].mesas++;
          semanas[semana].personas += (r.numeroPersonas as number) || 0;
          if (r.estadoFinal === "EJECUTADO") {
            semanas[semana].confirmadas++;
          } else {
            semanas[semana].canceladas++;
          }
        });
      }

      // Convertir a array ordenado
      datosAgrupados = Object.keys(semanas)
        .sort()
        .map((semana) => ({
          periodo: semana,
          totalReservas: semanas[semana].reservas,
          eventos: semanas[semana].eventos,
          mesas: semanas[semana].mesas,
          totalPersonas: semanas[semana].personas,
          confirmadas: semanas[semana].confirmadas,
          canceladas: semanas[semana].canceladas,
        }));
    } else {
      // Anual: agrupar por año
      const anos: Record<
        string,
        {
          reservas: number;
          eventos: number;
          mesas: number;
          personas: number;
          confirmadas: number;
          canceladas: number;
        }
      > = {};

      // Reservas actuales
      const reservasActuales = await (tenantPrisma as any).reserva.findMany({
        where: whereReservas,
        select: {
          fecha: true,
          tipoReserva: true,
          numeroPersonas: true,
          estado: true,
        },
      });

      reservasActuales.forEach((r: Record<string, unknown>) => {
        const fecha = r.fecha as Date;
        const ano = String(fecha.getFullYear());
        if (!anos[ano]) {
          anos[ano] = {
            reservas: 0,
            eventos: 0,
            mesas: 0,
            personas: 0,
            confirmadas: 0,
            canceladas: 0,
          };
        }
        anos[ano].reservas++;
        if (r.tipoReserva === "EVENTO") anos[ano].eventos++;
        if (r.tipoReserva === "MESA") anos[ano].mesas++;
        anos[ano].personas += (r.numeroPersonas as number) || 0;
        if (
          r.estado === "CONFIRMADO" ||
          r.estado === "ANTICIPO_PAGADO" ||
          r.estado === "CIERRE_TERMINACION"
        ) {
          anos[ano].confirmadas++;
        }
        if (r.estado === "CIERRE_CANCELACION") {
          anos[ano].canceladas++;
        }
      });

      // Reservas históricas si se incluyen
      if (filters.incluirHistoricas) {
        const reservasHistoricas = await (tenantPrisma as any).reservaHistorica.findMany({
          where: whereHistoricas,
          select: {
            fecha: true,
            tipoReserva: true,
            numeroPersonas: true,
            estadoFinal: true,
          },
        });

        reservasHistoricas.forEach((r: Record<string, unknown>) => {
          const fecha = r.fecha as Date;
          const ano = String(fecha.getFullYear());
          if (!anos[ano]) {
            anos[ano] = {
              reservas: 0,
              eventos: 0,
              mesas: 0,
              personas: 0,
              confirmadas: 0,
              canceladas: 0,
            };
          }
          anos[ano].reservas++;
          if (r.tipoReserva === "EVENTO") anos[ano].eventos++;
          if (r.tipoReserva === "MESA") anos[ano].mesas++;
          anos[ano].personas += (r.numeroPersonas as number) || 0;
          if (r.estadoFinal === "EJECUTADO") {
            anos[ano].confirmadas++;
          } else {
            anos[ano].canceladas++;
          }
        });
      }

      // Convertir a array ordenado
      datosAgrupados = Object.keys(anos)
        .sort()
        .map((ano) => ({
          periodo: ano,
          totalReservas: anos[ano].reservas,
          eventos: anos[ano].eventos,
          mesas: anos[ano].mesas,
          totalPersonas: anos[ano].personas,
          confirmadas: anos[ano].confirmadas,
          canceladas: anos[ano].canceladas,
        }));
    }

    // Obtener reservas por motivo
    const reservasPorMotivo = await (tenantPrisma as any).reserva.groupBy({
      by: ["motivoId"],
      where: whereReservas,
      _count: {
        id: true,
      },
    });

    // Obtener nombres de motivos
    const motivoIds = reservasPorMotivo
      .map((r: Record<string, unknown>) => r.motivoId as string)
      .filter(Boolean);
    const motivos = (await (
      tenantPrisma as unknown as {
        motivoReserva: {
          findMany: (
            args: Record<string, unknown>
          ) => Promise<Array<{ id: string; nombre: string }>>;
        };
      }
    ).motivoReserva.findMany({
      where: { id: { in: motivoIds } },
      select: { id: true, nombre: true },
    })) as Array<{ id: string; nombre: string }>;

    const reservasPorMotivoConNombre = reservasPorMotivo.map((r: Record<string, unknown>) => {
      const motivo = motivos.find((m) => m.id === (r.motivoId as string));
      return {
        motivoId: r.motivoId as string,
        motivoNombre: motivo?.nombre || "Sin motivo",
        total: (r._count as Record<string, unknown>)?.id as number,
      };
    });

    // Calcular KPIs generales
    const totalReservas = datosAgrupados.reduce((sum, d) => sum + d.totalReservas, 0);
    const totalConfirmadas = datosAgrupados.reduce((sum, d) => sum + d.confirmadas, 0);
    const totalCanceladas = datosAgrupados.reduce((sum, d) => sum + d.canceladas, 0);
    const totalPersonas = datosAgrupados.reduce((sum, d) => sum + d.totalPersonas, 0);
    const tasaConfirmacion =
      totalReservas > 0 ? Math.round((totalConfirmadas / totalReservas) * 100) : 0;
    const tasaCancelacion =
      totalReservas > 0 ? Math.round((totalCanceladas / totalReservas) * 100) : 0;

    return NextResponse.json({
      success: true,
      data: {
        periodo: filters.periodo,
        fechaInicio,
        fechaFin,
        kpis: {
          totalReservas,
          totalConfirmadas,
          totalCanceladas,
          totalPersonas,
          tasaConfirmacion,
          tasaCancelacion,
        },
        datosAgrupados,
        reservasPorMotivo: reservasPorMotivoConNombre,
      },
    });
  } catch (error) {
    logger.error({ error }, "Error obteniendo datos analíticos");
    return handleApiError(error);
  }
}
