/**
 * Tipos para Valor Ganado (EVM - Earned Value Management)
 */

import { BaseEntity } from "./proyecto.types";

// ============================================
// VALOR GANADO
// ============================================

export interface ValorGanado extends BaseEntity {
  proyectoId: string;
  fecha: Date;

  // Métricas base
  pv: number; // Planned Value
  ev: number; // Earned Value
  ac: number; // Actual Cost

  // Varianzas calculadas
  sv?: number | null; // Schedule Variance (EV - PV)
  cv?: number | null; // Cost Variance (EV - AC)

  // Índices de desempeño
  spi?: number | null; // Schedule Performance Index (EV / PV)
  cpi?: number | null; // Cost Performance Index (EV / AC)

  // Proyecciones
  eac?: number | null; // Estimate At Completion
  etc?: number | null; // Estimate To Complete
  vac?: number | null; // Variance At Completion

  // Porcentaje completado
  porcentajeCompletado?: number | null;

  // Notas
  notas?: string | null;
}

// ============================================
// DTOs
// ============================================

export interface CreateValorGanadoDTO {
  proyectoId: string;
  fecha: Date;
  pv: number;
  ev: number;
  ac: number;
  porcentajeCompletado?: number;
  notas?: string;
}

export interface UpdateValorGanadoDTO {
  pv?: number;
  ev?: number;
  ac?: number;
  porcentajeCompletado?: number;
  notas?: string;
}

// ============================================
// CÁLCULOS AUTOMÁTICOS
// ============================================

export interface EVMCalculado {
  // Valores base
  pv: number;
  ev: number;
  ac: number;

  // Varianzas
  sv: number; // Schedule Variance = EV - PV
  cv: number; // Cost Variance = EV - AC

  // Índices
  spi: number; // Schedule Performance Index = EV / PV
  cpi: number; // Cost Performance Index = EV / AC

  // Proyecciones
  bac: number; // Budget At Completion (presupuesto original)
  eac: number; // Estimate At Completion = BAC / CPI
  etc: number; // Estimate To Complete = EAC - AC
  vac: number; // Variance At Completion = BAC - EAC

  // Índice combinado
  tcpi: number; // To Complete Performance Index = (BAC - EV) / (BAC - AC)

  // Interpretaciones
  interpretaciones: EVMInterpretacion;
}

export interface EVMInterpretacion {
  cronograma: "ADELANTADO" | "A_TIEMPO" | "ATRASADO";
  costo: "BAJO_PRESUPUESTO" | "EN_PRESUPUESTO" | "SOBRE_PRESUPUESTO";
  salud: "EXCELENTE" | "BUENO" | "REGULAR" | "CRITICO";
  recomendaciones: string[];
}

// ============================================
// REPORTE EVM
// ============================================

export interface EVMReporte {
  proyecto: {
    id: string;
    nombre: string;
    fechaInicio: Date;
    fechaFinEstimada: Date;
    presupuestoEstimado: number;
  };

  // Datos actuales
  actual: EVMCalculado;

  // Histórico
  historico: ValorGanado[];

  // Tendencia
  tendencia: EVMTendencia;

  // Fecha del reporte
  fechaReporte: Date;
}

export interface EVMTendencia {
  spiTendencia: "MEJORANDO" | "ESTABLE" | "EMPEORANDO";
  cpiTendencia: "MEJORANDO" | "ESTABLE" | "EMPEORANDO";
  spiPromedio: number;
  cpiPromedio: number;
  proyeccionFechaFin: Date;
  proyeccionCostoFinal: number;
}

// ============================================
// GRÁFICOS
// ============================================

export interface EVMChartDataPoint {
  fecha: Date;
  pv: number;
  ev: number;
  ac: number;
  bac?: number;
}

export interface SPICPIChartDataPoint {
  fecha: Date;
  spi: number;
  cpi: number;
}

// ============================================
// PARÁMETROS DE CONFIGURACIÓN
// ============================================

export interface EVMConfig {
  // Umbral para considerar que el proyecto está en riesgo
  umbralSPIBajo: number; // Por defecto 0.9
  umbralCPIBajo: number; // Por defecto 0.9

  // Umbral para considerar crítico
  umbralSPICritico: number; // Por defecto 0.8
  umbralCPICritico: number; // Por defecto 0.8

  // Método de cálculo de EAC
  metodoEAC: "TIPICO" | "ATIPICO" | "COMBINADO";
  // TIPICO: EAC = BAC / CPI
  // ATIPICO: EAC = AC + (BAC - EV)
  // COMBINADO: EAC = AC + [(BAC - EV) / (CPI * SPI)]
}
