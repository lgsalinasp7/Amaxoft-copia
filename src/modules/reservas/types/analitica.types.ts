/**
 * Tipos y DTOs para Analítica y Reportes
 *
 * Dashboard analítico histórico y generación de reportes
 */

import { TipoReserva, EstadoReserva, EstadoFinalHistorico } from "./reserva.types";

// ============================================
// ENUMS
// ============================================

export enum PeriodoAnalisis {
  SEMANAL = "semanal",
  MENSUAL = "mensual",
  ANUAL = "anual",
}

export enum TipoReporte {
  RESERVAS_POR_MES = "reservas_por_mes",
  EVENTOS_POR_TIPO = "eventos_por_tipo",
  CLIENTES_RECURRENTES = "clientes_recurrentes",
  RESERVAS_CANCELADAS = "reservas_canceladas",
  OCUPACION_SEMANAL = "ocupacion_semanal",
  ESTADISTICAS_STAFF = "estadisticas_staff",
}

// ============================================
// KPIs
// ============================================

export interface KPIsGenerales {
  periodo: string;
  fechaInicio: Date;
  fechaFin: Date;

  // Totales
  totalReservas: number;
  totalEventos: number;
  totalMesas: number;

  // Estados
  reservasConfirmadas: number;
  reservasCanceladas: number;
  reservasPendientes: number;

  // Promedios
  promedioPersonasPorEvento: number;
  promedioPersonasPorMesa: number;

  // Tasas
  tasaCancelacion: number;
  tasaConfirmacion: number;

  // Comparación con período anterior
  variacionReservas?: number;
  variacionEventos?: number;
  variacionCancelaciones?: number;
}

export interface KPIsPorTipo {
  periodo: string;
  reservasMesa: {
    total: number;
    confirmadas: number;
    canceladas: number;
  };
  reservasEvento: {
    total: number;
    confirmadas: number;
    canceladas: number;
  };
}

export interface KPIsPorMotivo {
  motivoId: string;
  motivoNombre: string;
  total: number;
  porcentaje: number;
  promedioPersonas: number;
}

// ============================================
// DATOS PARA GRÁFICOS
// ============================================

export interface DatosGraficoTemporal {
  fecha: string; // Formato según periodo: "2024-01" para mensual, "2024-W01" para semanal
  totalReservas: number;
  totalEventos: number;
  totalMesas: number;
  confirmadas: number;
  canceladas: number;
}

export interface DatosGraficoTipo {
  tipo: TipoReserva;
  total: number;
  porcentaje: number;
}

export interface DatosGraficoMotivo {
  motivo: string;
  total: number;
  porcentaje: number;
}

export interface DatosGraficoEstado {
  estado: EstadoReserva | EstadoFinalHistorico;
  total: number;
  porcentaje: number;
}

// ============================================
// DTOs - FILTROS
// ============================================

export interface FilterAnaliticaDTO {
  fechaInicio?: Date;
  fechaFin?: Date;
  periodo?: PeriodoAnalisis;
  tipoReserva?: TipoReserva;
  motivoId?: string;
  incluirHistoricas?: boolean;
}

export interface FilterReporteDTO {
  tipo: TipoReporte;
  fechaInicio: Date;
  fechaFin: Date;
  tipoReserva?: TipoReserva;
  motivoId?: string;
  staffId?: string;
  formato?: "pdf" | "excel";
}

// ============================================
// RESPONSE TYPES
// ============================================

export interface DashboardAnaliticoResponse {
  periodo: PeriodoAnalisis;
  fechaInicio: Date;
  fechaFin: Date;

  kpis: KPIsGenerales;
  kpisPorTipo: KPIsPorTipo;
  kpisPorMotivo: KPIsPorMotivo[];

  graficos: {
    temporal: DatosGraficoTemporal[];
    porTipo: DatosGraficoTipo[];
    porMotivo: DatosGraficoMotivo[];
    porEstado: DatosGraficoEstado[];
  };
}

export interface ReporteGeneradoResponse {
  tipo: TipoReporte;
  formato: "pdf" | "excel";
  fechaGeneracion: Date;
  url?: string;
  data?: unknown; // Datos crudos si no se genera archivo
}

// ============================================
// AGREGACIONES
// ============================================

export interface AgregacionMensual {
  año: number;
  mes: number;
  total: number;
  eventos: number;
  mesas: number;
  confirmadas: number;
  canceladas: number;
  promedioPersonas: number;
}

export interface AgregacionSemanal {
  año: number;
  semana: number;
  fechaInicio: Date;
  fechaFin: Date;
  total: number;
  eventos: number;
  mesas: number;
}

export interface AgregacionAnual {
  año: number;
  total: number;
  eventos: number;
  mesas: number;
  tasaCancelacion: number;
  promedioMensual: number;
}

// ============================================
// COMPARACIONES
// ============================================

export interface ComparacionPeriodo {
  periodoActual: {
    fechaInicio: Date;
    fechaFin: Date;
    totalReservas: number;
  };
  periodoAnterior: {
    fechaInicio: Date;
    fechaFin: Date;
    totalReservas: number;
  };
  variacion: {
    absoluta: number;
    porcentual: number;
    tendencia: "aumento" | "disminucion" | "estable";
  };
}

// ============================================
// CLIENTES RECURRENTES
// ============================================

export interface ClienteRecurrente {
  telefono: string;
  nombre: string;
  email?: string;
  totalReservas: number;
  totalEventos: number;
  ultimaReserva: Date;
  promedioPersonas: number;
}

export interface ReporteClientesRecurrentes {
  periodo: string;
  totalClientes: number;
  clientesRecurrentes: number; // 2+ reservas
  porcentajeRecurrencia: number;
  topClientes: ClienteRecurrente[];
}
