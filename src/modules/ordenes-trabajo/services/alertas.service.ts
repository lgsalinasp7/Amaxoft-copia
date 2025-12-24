/**
 * Servicio de Alertas para Órdenes de Trabajo
 *
 * Genera alertas automáticas para:
 * - Órdenes atrasadas
 * - Actividades bloqueadas
 * - Vencimientos próximos
 */

import type { PrismaClient } from "@prisma/client";

export interface Alerta {
  id: string;
  tipo: "RETRASO" | "VENCIMIENTO" | "BLOQUEADA" | "SOBRE_PRESUPUESTO";
  severidad: "BAJA" | "MEDIA" | "ALTA" | "CRITICA";
  titulo: string;
  mensaje: string;
  ordenTrabajoId: string;
  ordenNumero: string;
  actividadId?: string;
  fechaCreacion: Date;
}

export class AlertasService {
  private prisma: PrismaClient;
  private diasAlertaRetraso: number;

  constructor(prismaClient: PrismaClient, diasAlertaRetraso: number = 3) {
    this.prisma = prismaClient;
    this.diasAlertaRetraso = diasAlertaRetraso;
  }

  /**
   * Obtener todas las alertas activas
   */
  async obtenerAlertas(): Promise<Alerta[]> {
    const alertas: Alerta[] = [];

    // Alertas de órdenes atrasadas
    const ordenesAtrasadas = await this.obtenerOrdenesAtrasadas();
    alertas.push(...ordenesAtrasadas);

    // Alertas de vencimientos próximos
    const vencimientosProximos = await this.obtenerVencimientosProximos();
    alertas.push(...vencimientosProximos);

    // Alertas de actividades bloqueadas
    const actividadesBloqueadas = await this.obtenerActividadesBloqueadas();
    alertas.push(...actividadesBloqueadas);

    // Alertas de sobre presupuesto
    const sobrePresupuesto = await this.obtenerSobrePresupuesto();
    alertas.push(...sobrePresupuesto);

    // Ordenar por severidad
    const ordenSeveridad = { CRITICA: 0, ALTA: 1, MEDIA: 2, BAJA: 3 };
    alertas.sort((a, b) => ordenSeveridad[a.severidad] - ordenSeveridad[b.severidad]);

    return alertas;
  }

  /**
   * Obtener alertas de órdenes atrasadas
   */
  private async obtenerOrdenesAtrasadas(): Promise<Alerta[]> {
    const hoy = new Date();

    const ordenes = await (this.prisma as any).ordenTrabajo.findMany({
      where: {
        estado: { in: ["PENDIENTE", "EN_PROGRESO"] },
        fechaFinEstimada: { lt: hoy },
      },
      select: {
        id: true,
        numero: true,
        nombre: true,
        fechaFinEstimada: true,
      },
    });

    return ordenes.map((orden: any) => {
      const diasAtraso = Math.ceil(
        (hoy.getTime() - new Date(orden.fechaFinEstimada).getTime()) /
          (1000 * 60 * 60 * 24)
      );

      return {
        id: `retraso-${orden.id}`,
        tipo: "RETRASO" as const,
        severidad: diasAtraso > 7 ? "CRITICA" : diasAtraso > 3 ? "ALTA" : "MEDIA",
        titulo: `Orden ${orden.numero} atrasada`,
        mensaje: `La orden "${orden.nombre}" tiene ${diasAtraso} días de atraso`,
        ordenTrabajoId: orden.id,
        ordenNumero: orden.numero,
        fechaCreacion: hoy,
      };
    });
  }

  /**
   * Obtener alertas de vencimientos próximos
   */
  private async obtenerVencimientosProximos(): Promise<Alerta[]> {
    const hoy = new Date();
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() + this.diasAlertaRetraso);

    const ordenes = await (this.prisma as any).ordenTrabajo.findMany({
      where: {
        estado: { in: ["PENDIENTE", "EN_PROGRESO"] },
        fechaFinEstimada: {
          gte: hoy,
          lte: fechaLimite,
        },
      },
      select: {
        id: true,
        numero: true,
        nombre: true,
        fechaFinEstimada: true,
        porcentajeAvance: true,
      },
    });

    return ordenes.map((orden: any) => {
      const diasRestantes = Math.ceil(
        (new Date(orden.fechaFinEstimada).getTime() - hoy.getTime()) /
          (1000 * 60 * 60 * 24)
      );

      const severidad =
        diasRestantes <= 1 && orden.porcentajeAvance < 90
          ? "ALTA"
          : orden.porcentajeAvance < 50
          ? "MEDIA"
          : "BAJA";

      return {
        id: `vencimiento-${orden.id}`,
        tipo: "VENCIMIENTO" as const,
        severidad,
        titulo: `Orden ${orden.numero} vence pronto`,
        mensaje: `La orden "${orden.nombre}" vence en ${diasRestantes} día(s) (${orden.porcentajeAvance}% completado)`,
        ordenTrabajoId: orden.id,
        ordenNumero: orden.numero,
        fechaCreacion: hoy,
      };
    });
  }

  /**
   * Obtener alertas de actividades bloqueadas
   */
  private async obtenerActividadesBloqueadas(): Promise<Alerta[]> {
    const hoy = new Date();

    const actividades = await (this.prisma as any).actividad.findMany({
      where: {
        estado: "BLOQUEADA",
      },
      include: {
        ordenTrabajo: {
          select: { id: true, numero: true, nombre: true },
        },
      },
    });

    return actividades.map((act: any) => ({
      id: `bloqueada-${act.id}`,
      tipo: "BLOQUEADA" as const,
      severidad: "MEDIA" as const,
      titulo: `Actividad bloqueada en ${act.ordenTrabajo.numero}`,
      mensaje: `La actividad "${act.nombre}" está bloqueada esperando dependencias`,
      ordenTrabajoId: act.ordenTrabajo.id,
      ordenNumero: act.ordenTrabajo.numero,
      actividadId: act.id,
      fechaCreacion: hoy,
    }));
  }

  /**
   * Obtener alertas de sobre presupuesto
   */
  private async obtenerSobrePresupuesto(): Promise<Alerta[]> {
    const hoy = new Date();

    const ordenes = await (this.prisma as any).ordenTrabajo.findMany({
      where: {
        estado: { in: ["PENDIENTE", "EN_PROGRESO"] },
        presupuestoEstimado: { not: null },
        costoReal: { not: null },
      },
      select: {
        id: true,
        numero: true,
        nombre: true,
        presupuestoEstimado: true,
        costoReal: true,
      },
    });

    return ordenes
      .filter((orden: any) => {
        const presupuesto = parseFloat(orden.presupuestoEstimado);
        const costo = parseFloat(orden.costoReal);
        return costo > presupuesto * 0.9; // Más del 90% del presupuesto
      })
      .map((orden: any) => {
        const presupuesto = parseFloat(orden.presupuestoEstimado);
        const costo = parseFloat(orden.costoReal);
        const porcentajeGastado = Math.round((costo / presupuesto) * 100);
        const sobrepasado = costo > presupuesto;

        return {
          id: `presupuesto-${orden.id}`,
          tipo: "SOBRE_PRESUPUESTO" as const,
          severidad: sobrepasado ? "ALTA" : "MEDIA",
          titulo: sobrepasado
            ? `Orden ${orden.numero} sobre presupuesto`
            : `Orden ${orden.numero} cerca del límite`,
          mensaje: `La orden "${orden.nombre}" ha usado ${porcentajeGastado}% del presupuesto`,
          ordenTrabajoId: orden.id,
          ordenNumero: orden.numero,
          fechaCreacion: hoy,
        };
      });
  }

  /**
   * Obtener resumen de alertas por severidad
   */
  async obtenerResumen(): Promise<Record<string, number>> {
    const alertas = await this.obtenerAlertas();

    return {
      total: alertas.length,
      criticas: alertas.filter((a) => a.severidad === "CRITICA").length,
      altas: alertas.filter((a) => a.severidad === "ALTA").length,
      medias: alertas.filter((a) => a.severidad === "MEDIA").length,
      bajas: alertas.filter((a) => a.severidad === "BAJA").length,
    };
  }
}

export default AlertasService;

