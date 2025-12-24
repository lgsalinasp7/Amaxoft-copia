/**
 * Servicio de reportes de órdenes de trabajo
 *
 * NOTA: Este servicio es un STUB mientras se implementa el tenant schema completo.
 * Los métodos retornan datos mock por ahora.
 */

import type { TenantPrismaClient } from "@/infrastructure/database";

export interface ReporteProgresoGeneral {
  totalOrdenes: number;
  ordenesPorEstado: {
    estado: string;
    cantidad: number;
    porcentaje: number;
  }[];
  progresoPromedio: number;
  ordenesAtrasadas: number;
  ordenesCriticas: number;
  tendencia: {
    fecha: string;
    completadas: number;
    nuevas: number;
  }[];
}

export interface ReporteCargaTrabajo {
  recursosHumanos: {
    id: string;
    nombre: string;
    horasAsignadas: number;
    horasTrabajadas: number;
    horasDisponibles: number;
    porcentajeOcupacion: number;
    ordenesAsignadas: number;
    actividadesEnProgreso: number;
  }[];
  promedioCargaEquipo: number;
  recursoMasOcupado: string;
  recursoMenosOcupado: string;
}

export interface ReporteCargaTrabajoUsuario {
  usuarioId: string;
  nombre: string;
  horasAsignadas: number;
  horasTrabajadas: number;
  ordenesAsignadas: number;
  porcentajeOcupacion: number;
}

export interface ReporteCostosOrden {
  ordenId: string;
  ordenNombre: string;
  presupuestoEstimado: number;
  costoReal: number;
  diferencia: number;
  porcentajeConsumido: number;
  desglosePorActividad: {
    actividadId: string;
    actividadNombre: string;
    costoRecursosHumanos: number;
    costoMateriales: number;
    costoTotal: number;
  }[];
}

export class ReportesService {
  private db: unknown;

  constructor(prisma: TenantPrismaClient) {
    this.db = prisma;
  }

  /**
   * Genera reporte de progreso general
   */
  async generarReporteProgreso(): Promise<ReporteProgresoGeneral> {
    // TODO: Implementar cuando el tenant schema esté generado
    return {
      totalOrdenes: 0,
      ordenesPorEstado: [],
      progresoPromedio: 0,
      ordenesAtrasadas: 0,
      ordenesCriticas: 0,
      tendencia: [],
    };
  }

  /**
   * Genera reporte de carga de trabajo
   */
  async generarReporteCargaTrabajo(): Promise<ReporteCargaTrabajo> {
    // TODO: Implementar cuando el tenant schema esté generado
    return {
      recursosHumanos: [],
      promedioCargaEquipo: 0,
      recursoMasOcupado: "",
      recursoMenosOcupado: "",
    };
  }

  /**
   * Genera reporte de costos de una orden
   */
  async generarReporteCostos(ordenId: string): Promise<ReporteCostosOrden | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Genera reporte de órdenes atrasadas
   */
  async generarReporteAtrasadas(): Promise<{
    ordenes: {
      id: string;
      numero: string;
      nombre: string;
      diasAtraso: number;
      fechaFinEstimada: Date;
      porcentajeAvance: number;
    }[];
    totalAtrasadas: number;
    promedioDiasAtraso: number;
  }> {
    // TODO: Implementar cuando el tenant schema esté generado
    return {
      ordenes: [],
      totalAtrasadas: 0,
      promedioDiasAtraso: 0,
    };
  }

  /**
   * Genera reporte de tiempo vs estimado
   */
  async generarReporteTiempoVsEstimado(): Promise<{
    ordenes: {
      id: string;
      nombre: string;
      horasEstimadas: number;
      horasReales: number;
      diferencia: number;
      eficiencia: number;
    }[];
    promedioEficiencia: number;
  }> {
    // TODO: Implementar cuando el tenant schema esté generado
    return {
      ordenes: [],
      promedioEficiencia: 100,
    };
  }
}

export default ReportesService;
