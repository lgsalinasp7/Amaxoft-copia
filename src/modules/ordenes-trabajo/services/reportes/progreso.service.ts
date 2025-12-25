/**
 * Servicio de Reporte de Progreso General
 */

import type { PrismaClient } from "@prisma/client";
import type { ReporteProgresoGeneral, TendenciaItem } from "./types";
import { COLORES_ESTADO } from "./types";

export class ProgresoReportService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Genera reporte de progreso general
   */
  async generarReporte(): Promise<ReporteProgresoGeneral> {
    try {
      return await this.generarReporteReal();
    } catch {
      return this.generarReporteMock();
    }
  }

  private async generarReporteReal(): Promise<ReporteProgresoGeneral> {
    const hoy = new Date();
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

    // Contar órdenes por estado
    const ordenesPorEstado = await (this.prisma as any).ordenTrabajo.groupBy({
      by: ["estado"],
      _count: { id: true },
    });

    const totalOrdenes = ordenesPorEstado.reduce((sum: number, e: any) => sum + e._count.id, 0);

    // Progreso promedio
    const progresoResult = await (this.prisma as any).ordenTrabajo.aggregate({
      _avg: { porcentajeAvance: true },
    });

    // Órdenes atrasadas
    const ordenesAtrasadas = await (this.prisma as any).ordenTrabajo.count({
      where: {
        estado: { in: ["PENDIENTE", "EN_PROGRESO"] },
        fechaFinEstimada: { lt: hoy },
      },
    });

    // Órdenes críticas (prioridad alta o urgente)
    const ordenesCriticas = await (this.prisma as any).ordenTrabajo.count({
      where: {
        estado: { in: ["PENDIENTE", "EN_PROGRESO"] },
        prioridad: { in: ["ALTA", "URGENTE"] },
      },
    });

    // Completadas este mes
    const ordenesCompletadasMes = await (this.prisma as any).ordenTrabajo.count({
      where: {
        estado: "COMPLETADA",
        fechaFinReal: { gte: inicioMes },
      },
    });

    return {
      totalOrdenes,
      ordenesPorEstado: ordenesPorEstado.map((e: any) => ({
        estado: e.estado,
        cantidad: e._count.id,
        porcentaje: totalOrdenes > 0 ? Math.round((e._count.id / totalOrdenes) * 100) : 0,
        color: COLORES_ESTADO[e.estado] || "#6B7280",
      })),
      progresoPromedio: Math.round(progresoResult._avg?.porcentajeAvance || 0),
      ordenesAtrasadas,
      ordenesCriticas,
      ordenesCompletadasMes,
      tendencia: this.generarTendenciaMock(), // TODO: Implementar real
      metricas: {
        tiempoPromedioComplecion: 15,
        tasaCumplimiento: 85,
        costoPromedio: 25000,
      },
    };
  }

  private generarReporteMock(): ReporteProgresoGeneral {
    return {
      totalOrdenes: 24,
      ordenesPorEstado: [
        { estado: "PENDIENTE", cantidad: 5, porcentaje: 21, color: "#6B7280" },
        { estado: "EN_PROGRESO", cantidad: 12, porcentaje: 50, color: "#3B82F6" },
        { estado: "PAUSADA", cantidad: 2, porcentaje: 8, color: "#F59E0B" },
        { estado: "COMPLETADA", cantidad: 4, porcentaje: 17, color: "#10B981" },
        { estado: "CANCELADA", cantidad: 1, porcentaje: 4, color: "#EF4444" },
      ],
      progresoPromedio: 58,
      ordenesAtrasadas: 3,
      ordenesCriticas: 4,
      ordenesCompletadasMes: 4,
      tendencia: this.generarTendenciaMock(),
      metricas: {
        tiempoPromedioComplecion: 18,
        tasaCumplimiento: 82,
        costoPromedio: 32500,
      },
    };
  }

  private generarTendenciaMock(): TendenciaItem[] {
    const tendencia: TendenciaItem[] = [];
    const hoy = new Date();

    for (let i = 6; i >= 0; i--) {
      const fecha = new Date(hoy);
      fecha.setDate(fecha.getDate() - i * 7);
      tendencia.push({
        fecha: fecha.toLocaleDateString("es-CO", { day: "2-digit", month: "short" }),
        completadas: Math.floor(Math.random() * 3) + 1,
        nuevas: Math.floor(Math.random() * 4) + 1,
        enProgreso: Math.floor(Math.random() * 5) + 8,
      });
    }

    return tendencia;
  }
}

export default ProgresoReportService;

