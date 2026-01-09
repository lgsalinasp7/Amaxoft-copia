/**
 * Tipos para Product Backlog y Sprint Backlog
 */

import { BaseEntity } from "./proyecto.types";

// ============================================
// ENUMS
// ============================================

export enum TipoBacklogItem {
  USER_STORY = "USER_STORY",
  BUG = "BUG",
  TECHNICAL_DEBT = "TECHNICAL_DEBT",
  SPIKE = "SPIKE",
  TASK = "TASK",
  EPIC = "EPIC",
}

export enum PrioridadBacklog {
  MUST_HAVE = "MUST_HAVE",
  SHOULD_HAVE = "SHOULD_HAVE",
  COULD_HAVE = "COULD_HAVE",
  WONT_HAVE = "WONT_HAVE",
  ALTA = "ALTA",
  MEDIA = "MEDIA",
  BAJA = "BAJA",
}

export enum EstadoBacklogItem {
  NUEVO = "NUEVO",
  REFINADO = "REFINADO",
  LISTO = "LISTO",
  EN_SPRINT = "EN_SPRINT",
  COMPLETADO = "COMPLETADO",
  CANCELADO = "CANCELADO",
}

export enum EstadoSprintItem {
  TODO = "TODO",
  IN_PROGRESS = "IN_PROGRESS",
  IN_REVIEW = "IN_REVIEW",
  DONE = "DONE",
  BLOCKED = "BLOCKED",
}

// ============================================
// PRODUCT BACKLOG ITEM
// ============================================

export interface ProductBacklogItem extends BaseEntity {
  proyectoId: string;
  titulo: string;
  descripcion?: string | null;
  comoUsuario?: string | null;
  quiero?: string | null;
  paraque?: string | null;
  tipo: TipoBacklogItem;
  prioridad: PrioridadBacklog;
  orden: number;
  storyPoints?: number | null;
  horasEstimadas?: number | null;
  estado: EstadoBacklogItem;
  criteriosAceptacion?: string | null;
  etiquetas: string[];
}

// ============================================
// SPRINT BACKLOG ITEM
// ============================================

export interface SprintBacklogItem extends BaseEntity {
  sprintId: string;
  productBacklogItemId: string;
  estado: EstadoSprintItem;
  asignadoAId?: string | null;
  horasEstimadas?: number | null;
  horasTrabajadas?: number | null;
  fechaInicio?: Date | null;
  fechaFin?: Date | null;
  notas?: string | null;
}

// ============================================
// DTOs
// ============================================

export interface CreateProductBacklogItemDTO {
  proyectoId: string;
  titulo: string;
  descripcion?: string;
  comoUsuario?: string;
  quiero?: string;
  paraque?: string;
  tipo?: TipoBacklogItem;
  prioridad?: PrioridadBacklog;
  storyPoints?: number;
  horasEstimadas?: number;
  criteriosAceptacion?: string;
  etiquetas?: string[];
}

export interface UpdateProductBacklogItemDTO {
  titulo?: string;
  descripcion?: string;
  comoUsuario?: string;
  quiero?: string;
  paraque?: string;
  tipo?: TipoBacklogItem;
  prioridad?: PrioridadBacklog;
  orden?: number;
  storyPoints?: number;
  horasEstimadas?: number;
  estado?: EstadoBacklogItem;
  criteriosAceptacion?: string;
  etiquetas?: string[];
}

export interface CreateSprintBacklogItemDTO {
  sprintId: string;
  productBacklogItemId: string;
  asignadoAId?: string;
  horasEstimadas?: number;
}

export interface UpdateSprintBacklogItemDTO {
  estado?: EstadoSprintItem;
  asignadoAId?: string;
  horasEstimadas?: number;
  horasTrabajadas?: number;
  fechaInicio?: Date;
  fechaFin?: Date;
  notas?: string;
}

// ============================================
// CON RELACIONES
// ============================================

export interface ProductBacklogItemConSprint extends ProductBacklogItem {
  sprintItems?: SprintBacklogItem[];
  sprintActual?: {
    id: string;
    numero: number;
    nombre: string;
  } | null;
}

export interface SprintBacklogItemConDetalles extends SprintBacklogItem {
  productBacklogItem: ProductBacklogItem;
  asignadoA?: {
    id: string;
    nombre: string;
    email: string;
  } | null;
}

// ============================================
// FILTROS
// ============================================

export interface ProductBacklogFilters {
  proyectoId: string;
  tipo?: TipoBacklogItem;
  prioridad?: PrioridadBacklog;
  estado?: EstadoBacklogItem;
  etiqueta?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface SprintBacklogFilters {
  sprintId: string;
  estado?: EstadoSprintItem;
  asignadoAId?: string;
}

// ============================================
// MÉTRICAS DEL BACKLOG
// ============================================

export interface BacklogMetricas {
  totalItems: number;
  itemsPorEstado: Record<EstadoBacklogItem, number>;
  itemsPorTipo: Record<TipoBacklogItem, number>;
  itemsPorPrioridad: Record<PrioridadBacklog, number>;
  totalStoryPoints: number;
  storyPointsCompletados: number;
  storyPointsEnSprint: number;
  storyPointsPendientes: number;
}

// ============================================
// REORDENAMIENTO
// ============================================

export interface ReorderBacklogDTO {
  proyectoId: string;
  items: {
    id: string;
    orden: number;
  }[];
}
