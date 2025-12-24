/**
 * Servicio para cálculo de progreso de órdenes
 *
 * Soporta diferentes métodos de cálculo:
 * - POR_ACTIVIDADES: % basado en actividades completadas
 * - POR_HORAS: % basado en horas trabajadas vs estimadas
 * - POR_ENTREGABLES: % basado en entregables aprobados
 * - MANUAL: % ingresado manualmente
 */

import type { PrismaClient } from "@prisma/client";
import type { MetodoProgreso } from "../types";

interface ProgresoResult {
  porcentaje: number;
  detalles: {
    completadas?: number;
    total?: number;
    horasTrabajadas?: number;
    horasEstimadas?: number;
  };
}

export class ProgresoService {
  private prisma: PrismaClient;

  constructor(prismaClient: PrismaClient) {
    this.prisma = prismaClient;
  }

  /**
   * Calcular progreso de una orden según su método configurado
   */
  async calcularProgreso(ordenTrabajoId: string): Promise<ProgresoResult> {
    // Obtener la orden con su método de progreso
    const orden = await (this.prisma as any).ordenTrabajo.findUnique({
      where: { id: ordenTrabajoId },
      select: {
        metodoProgreso: true,
        porcentajeAvance: true,
      },
    });

    if (!orden) {
      throw new Error("Orden de trabajo no encontrada");
    }

    switch (orden.metodoProgreso) {
      case "POR_ACTIVIDADES":
        return this.calcularPorActividades(ordenTrabajoId);
      case "POR_HORAS":
        return this.calcularPorHoras(ordenTrabajoId);
      case "POR_ENTREGABLES":
        return this.calcularPorEntregables(ordenTrabajoId);
      case "MANUAL":
        return {
          porcentaje: orden.porcentajeAvance,
          detalles: {},
        };
      default:
        return this.calcularPorActividades(ordenTrabajoId);
    }
  }

  /**
   * Calcular progreso por actividades completadas
   */
  private async calcularPorActividades(
    ordenTrabajoId: string
  ): Promise<ProgresoResult> {
    const actividades = await (this.prisma as any).actividad.findMany({
      where: { ordenTrabajoId },
      select: { estado: true, porcentaje: true },
    });

    if (actividades.length === 0) {
      return { porcentaje: 0, detalles: { completadas: 0, total: 0 } };
    }

    // Calcular promedio ponderado de porcentajes
    const sumaTotal = actividades.reduce(
      (sum: number, act: any) => sum + (act.porcentaje || 0),
      0
    );
    const porcentaje = Math.round(sumaTotal / actividades.length);

    const completadas = actividades.filter(
      (a: any) => a.estado === "COMPLETADA"
    ).length;

    return {
      porcentaje,
      detalles: {
        completadas,
        total: actividades.length,
      },
    };
  }

  /**
   * Calcular progreso por horas trabajadas
   */
  private async calcularPorHoras(
    ordenTrabajoId: string
  ): Promise<ProgresoResult> {
    // Obtener horas estimadas de todas las actividades
    const actividades = await (this.prisma as any).actividad.findMany({
      where: { ordenTrabajoId },
      select: { id: true, horasEstimadas: true, horasReales: true },
    });

    const horasEstimadas = actividades.reduce(
      (sum: number, act: any) => sum + (parseFloat(act.horasEstimadas) || 0),
      0
    );

    const horasReales = actividades.reduce(
      (sum: number, act: any) => sum + (parseFloat(act.horasReales) || 0),
      0
    );

    if (horasEstimadas === 0) {
      return { porcentaje: 0, detalles: { horasTrabajadas: 0, horasEstimadas: 0 } };
    }

    const porcentaje = Math.min(100, Math.round((horasReales / horasEstimadas) * 100));

    return {
      porcentaje,
      detalles: {
        horasTrabajadas: horasReales,
        horasEstimadas,
      },
    };
  }

  /**
   * Calcular progreso por entregables
   * (Similar a actividades, pero solo cuenta las completadas)
   */
  private async calcularPorEntregables(
    ordenTrabajoId: string
  ): Promise<ProgresoResult> {
    const actividades = await (this.prisma as any).actividad.findMany({
      where: { ordenTrabajoId },
      select: { estado: true },
    });

    if (actividades.length === 0) {
      return { porcentaje: 0, detalles: { completadas: 0, total: 0 } };
    }

    const completadas = actividades.filter(
      (a: any) => a.estado === "COMPLETADA"
    ).length;

    const porcentaje = Math.round((completadas / actividades.length) * 100);

    return {
      porcentaje,
      detalles: {
        completadas,
        total: actividades.length,
      },
    };
  }

  /**
   * Actualizar progreso de una orden
   */
  async actualizarProgreso(ordenTrabajoId: string): Promise<number> {
    const resultado = await this.calcularProgreso(ordenTrabajoId);

    await (this.prisma as any).ordenTrabajo.update({
      where: { id: ordenTrabajoId },
      data: {
        porcentajeAvance: resultado.porcentaje,
        updatedAt: new Date(),
      },
    });

    return resultado.porcentaje;
  }

  /**
   * Cambiar método de progreso de una orden
   */
  async cambiarMetodo(
    ordenTrabajoId: string,
    nuevoMetodo: MetodoProgreso
  ): Promise<number> {
    await (this.prisma as any).ordenTrabajo.update({
      where: { id: ordenTrabajoId },
      data: { metodoProgreso: nuevoMetodo },
    });

    // Recalcular progreso con el nuevo método
    return this.actualizarProgreso(ordenTrabajoId);
  }

  /**
   * Establecer progreso manual
   */
  async establecerProgresoManual(
    ordenTrabajoId: string,
    porcentaje: number
  ): Promise<void> {
    const porcentajeValidado = Math.min(100, Math.max(0, porcentaje));

    await (this.prisma as any).ordenTrabajo.update({
      where: { id: ordenTrabajoId },
      data: {
        porcentajeAvance: porcentajeValidado,
        metodoProgreso: "MANUAL",
        updatedAt: new Date(),
      },
    });
  }
}

export default ProgresoService;

