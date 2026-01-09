/**
 * Tipos para Sprints (Modo Scrum)
 */

import { BaseEntity } from "./proyecto.types";

// ============================================
// ENUMS
// ============================================

export enum EstadoSprint {
  PLANIFICADO = "PLANIFICADO",
  EN_PROGRESO = "EN_PROGRESO",
  COMPLETADO = "COMPLETADO",
  CANCELADO = "CANCELADO",
}

// ============================================
// SPRINT
// ============================================

export interface Sprint extends BaseEntity {
  proyectoId: string;
  numero: number;
  nombre: string;
  objetivo?: string | null;
  esSprint0: boolean;
  duracionSemanas: number;
  fechaInicio: Date;
  fechaFin: Date;
  estado: EstadoSprint;
  velocidadPlanificada?: number | null;
  velocidadReal?: number | null;
}

// ============================================
// DTOs
// ============================================

export interface CreateSprintDTO {
  proyectoId: string;
  numero: number;
  nombre: string;
  objetivo?: string;
  esSprint0?: boolean;
  duracionSemanas?: number;
  fechaInicio: Date;
  fechaFin: Date;
  velocidadPlanificada?: number;
}

export interface UpdateSprintDTO {
  nombre?: string;
  objetivo?: string;
  duracionSemanas?: number;
  fechaInicio?: Date;
  fechaFin?: Date;
  estado?: EstadoSprint;
  velocidadPlanificada?: number;
  velocidadReal?: number;
}

// ============================================
// SPRINT CON RELACIONES
// ============================================

export interface SprintConRelaciones extends Sprint {
  backlogItems: SprintBacklogItemResumen[];
  eventos: EventoResumen[];
  metricas: SprintMetricas;
}

export interface SprintBacklogItemResumen {
  id: string;
  titulo: string;
  estado: string;
  storyPoints?: number;
  asignadoA?: string;
}

export interface EventoResumen {
  id: string;
  tipo: string;
  titulo: string;
  fechaProgramada: Date;
  estado: string;
}

export interface SprintMetricas {
  totalItems: number;
  itemsCompletados: number;
  storyPointsPlanificados: number;
  storyPointsCompletados: number;
  horasEstimadas: number;
  horasTrabajadas: number;
  porcentajeCompletado: number;
}

// ============================================
// FILTROS
// ============================================

export interface SprintFilters {
  proyectoId: string;
  estado?: EstadoSprint;
  page?: number;
  limit?: number;
}

// ============================================
// BURNDOWN DATA
// ============================================

export interface BurndownDataPoint {
  fecha: Date;
  storyPointsRestantes: number;
  storyPointsIdeales: number;
  horasRestantes?: number;
}

export interface SprintBurndownData {
  sprint: Sprint;
  puntos: BurndownDataPoint[];
}

// ============================================
// VELOCITY
// ============================================

export interface VelocityData {
  sprintNumero: number;
  sprintNombre: string;
  storyPointsCompletados: number;
  storyPointsPlanificados: number;
  fechaFin: Date;
}

export interface VelocityReport {
  velocidadPromedio: number;
  velocidadUltimosSprints: number;
  tendencia: "MEJORANDO" | "ESTABLE" | "DECAYENDO";
  historico: VelocityData[];
}
