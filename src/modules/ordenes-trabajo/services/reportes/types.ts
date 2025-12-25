/**
 * Tipos e interfaces para el sistema de reportes
 */

// ============================================
// REPORTE DE PROGRESO GENERAL
// ============================================

export interface ReporteProgresoGeneral {
  totalOrdenes: number;
  ordenesPorEstado: {
    estado: string;
    cantidad: number;
    porcentaje: number;
    color: string;
  }[];
  progresoPromedio: number;
  ordenesAtrasadas: number;
  ordenesCriticas: number;
  ordenesCompletadasMes: number;
  tendencia: TendenciaItem[];
  metricas: MetricasProgreso;
}

export interface TendenciaItem {
  fecha: string;
  completadas: number;
  nuevas: number;
  enProgreso: number;
}

export interface MetricasProgreso {
  tiempoPromedioComplecion: number; // días
  tasaCumplimiento: number; // %
  costoPromedio: number;
}

// ============================================
// REPORTE DE CARGA DE TRABAJO
// ============================================

export interface RecursoHumano {
  id: string;
  nombre: string;
  cargo?: string;
  horasAsignadas: number;
  horasTrabajadas: number;
  horasDisponibles: number;
  porcentajeOcupacion: number;
  ordenesAsignadas: number;
  actividadesEnProgreso: number;
  actividadesCompletadas: number;
  eficiencia: number; // horasEstimadas / horasReales
}

export interface AlertaSobrecarga {
  recursoId: string;
  nombre: string;
  porcentaje: number;
}

export interface ReporteCargaTrabajo {
  recursosHumanos: RecursoHumano[];
  promedioCargaEquipo: number;
  recursoMasOcupado: string;
  recursoMenosOcupado: string;
  alertaSobrecarga: AlertaSobrecarga[];
}

// ============================================
// REPORTE DE COSTOS
// ============================================

export interface DesglosePorCategoria {
  categoria: string;
  costoEstimado: number;
  costoReal: number;
  diferencia: number;
}

export interface DesglosePorActividad {
  actividadId: string;
  actividadNombre: string;
  costoRecursosHumanos: number;
  costoMateriales: number;
  costoTotal: number;
}

export interface ReporteCostosOrden {
  ordenId: string;
  ordenNumero: string;
  ordenNombre: string;
  estado: string;
  presupuestoEstimado: number;
  costoReal: number;
  diferencia: number;
  porcentajeConsumido: number;
  variacion: number; // % de variación
  desglosePorCategoria: DesglosePorCategoria[];
  desglosePorActividad: DesglosePorActividad[];
}

export interface DistribucionCategoria {
  categoria: string;
  monto: number;
  porcentaje: number;
}

export interface ReporteCostosGeneral {
  totalPresupuestado: number;
  totalGastado: number;
  diferenciaTotalTotal: number;
  porcentajeEjecucion: number;
  ordenesSobrePresupuesto: number;
  ordenesBajoPresupuesto: number;
  ordenes: ReporteCostosOrden[];
  distribucionPorCategoria: DistribucionCategoria[];
}

// ============================================
// REPORTE DE ÓRDENES ATRASADAS
// ============================================

export interface OrdenAtrasada {
  id: string;
  numero: string;
  nombre: string;
  diasAtraso: number;
  fechaFinEstimada: Date;
  porcentajeAvance: number;
  responsable: string;
  prioridad: string;
  actividadesPendientes: number;
}

export interface ReporteAtrasadas {
  ordenes: OrdenAtrasada[];
  totalAtrasadas: number;
  promedioDiasAtraso: number;
  impactoEstimado: number;
  ordenMasAtrasada: string;
}

// ============================================
// REPORTE DE TIEMPO VS ESTIMADO
// ============================================

export interface OrdenTiempoEstimado {
  id: string;
  numero: string;
  nombre: string;
  horasEstimadas: number;
  horasReales: number;
  diferencia: number;
  eficiencia: number;
  estado: string;
}

export interface ReporteTiempoVsEstimado {
  ordenes: OrdenTiempoEstimado[];
  promedioEficiencia: number;
  totalHorasEstimadas: number;
  totalHorasReales: number;
  variacionTotal: number;
  ordenMasEficiente: string;
  ordenMenosEficiente: string;
}

// ============================================
// CONSTANTES
// ============================================

export const COLORES_ESTADO: Record<string, string> = {
  PENDIENTE: "#6B7280",
  EN_PROGRESO: "#3B82F6",
  PAUSADA: "#F59E0B",
  COMPLETADA: "#10B981",
  CANCELADA: "#EF4444",
};

