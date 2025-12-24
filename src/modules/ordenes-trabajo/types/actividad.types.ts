/**
 * Tipos e interfaces para Actividades
 */

import type { BaseEntity } from "@/shared/types";

/**
 * Estado de la actividad
 */
export type EstadoActividad =
  | "PENDIENTE"
  | "EN_PROGRESO"
  | "PAUSADA"
  | "COMPLETADA"
  | "CANCELADA"
  | "BLOQUEADA";

/**
 * Prioridad de la actividad
 */
export type PrioridadActividad = "BAJA" | "MEDIA" | "ALTA" | "CRITICA" | "URGENTE";

/**
 * Tipo de dependencia entre actividades
 */
export type TipoDependencia = "NINGUNA" | "FIN_A_INICIO" | "PARALELA";

/**
 * Modelo de Actividad
 */
export interface Actividad extends BaseEntity {
  // Relación con orden
  ordenTrabajoId: string;

  // Información
  nombre: string;
  descripcion?: string | null;

  // Orden y dependencias
  orden: number;
  dependeDeId?: string | null;
  tipoDependencia: TipoDependencia;

  // Fechas
  fechaInicio?: Date | null;
  fechaFinEstimada?: Date | null;
  fechaFinReal?: Date | null;

  // Estimación de tiempo
  horasEstimadas?: number | null;
  horasReales?: number | null;

  // Estado y progreso
  estado: EstadoActividad;
  prioridad?: PrioridadActividad;
  porcentaje: number; // 0-100
  porcentajeAvance?: number; // Alias para porcentaje

  // Asignación
  asignadoAId?: string | null;
  asignadoANombre?: string | null;

  // Para vista Kanban
  columnaKanban?: string;
}

/**
 * DTO para crear actividad
 */
export interface CreateActividadDTO {
  ordenTrabajoId: string;
  nombre: string;
  descripcion?: string;
  orden?: number;
  dependeDeId?: string;
  tipoDependencia?: TipoDependencia;
  fechaInicio?: Date;
  fechaFinEstimada?: Date;
  horasEstimadas?: number;
  asignadoAId?: string;
}

/**
 * DTO para actualizar actividad
 */
export interface UpdateActividadDTO {
  nombre?: string;
  descripcion?: string;
  orden?: number;
  dependeDeId?: string;
  tipoDependencia?: TipoDependencia;
  fechaInicio?: Date;
  fechaFinEstimada?: Date;
  fechaFinReal?: Date;
  horasEstimadas?: number;
  horasReales?: number;
  estado?: EstadoActividad;
  porcentaje?: number;
  asignadoAId?: string;
}

/**
 * Actividad para vista Kanban
 */
export interface ActividadKanban {
  id: string;
  nombre: string;
  descripcion?: string | null;
  estado: EstadoActividad;
  prioridad?: string;
  asignadoANombre?: string | null;
  fechaFinEstimada?: Date | null;
  ordenTrabajoNombre: string;
}

/**
 * Columnas del Kanban
 */
export interface KanbanColumn {
  id: EstadoActividad;
  title: string;
  items: ActividadKanban[];
  color: string;
}

/**
 * Resultado de mover actividad en Kanban
 */
export interface KanbanMoveResult {
  actividadId: string;
  nuevoEstado: EstadoActividad;
  nuevaPosicion: number;
}
