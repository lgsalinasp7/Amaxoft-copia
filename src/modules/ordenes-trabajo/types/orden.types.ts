/**
 * Tipos e interfaces para Órdenes de Trabajo
 */

import type { BaseEntity } from "@/shared/types";

/**
 * Estado de la orden de trabajo
 */
export type EstadoOrden =
  | "PENDIENTE"
  | "EN_PROGRESO"
  | "PAUSADA"
  | "COMPLETADA"
  | "CANCELADA";

/**
 * Prioridad de la orden
 */
export type Prioridad = "BAJA" | "MEDIA" | "ALTA" | "URGENTE";

/**
 * Método de cálculo de progreso
 */
export type MetodoProgreso =
  | "POR_ACTIVIDADES"
  | "POR_HORAS"
  | "POR_ENTREGABLES"
  | "MANUAL";

/**
 * Modelo de Orden de Trabajo
 */
export interface OrdenTrabajo extends BaseEntity {
  // Numeración
  numero: string; // "OT-000001"

  // Información básica
  nombre: string;
  descripcion?: string | null;

  // Fechas
  fechaInicio: Date;
  fechaFinEstimada: Date;
  fechaFinReal?: Date | null;

  // Presupuesto
  presupuestoEstimado?: number | null;
  costoReal?: number | null;

  // Progreso
  porcentajeAvance: number; // 0-100
  metodoProgreso: MetodoProgreso;

  // Estado
  estado: EstadoOrden;
  prioridad: Prioridad;

  // Plantilla usada
  plantillaId?: string | null;

  // Responsable
  responsableId?: string | null;

  // Cliente/Proyecto asociado
  clienteNombre?: string | null;
  proyectoNombre?: string | null;

  // Relaciones (cuando se incluyen)
  actividades?: Actividad[];
  recursos?: AsignacionRecurso[];
}

/**
 * DTO para crear orden de trabajo
 */
export interface CreateOrdenDTO {
  nombre: string;
  descripcion?: string;
  fechaInicio: Date;
  fechaFinEstimada: Date;
  presupuestoEstimado?: number;
  prioridad?: Prioridad;
  metodoProgreso?: MetodoProgreso;
  responsableId?: string;
  plantillaId?: string;
  clienteNombre?: string;
  proyectoNombre?: string;
}

/**
 * DTO para actualizar orden de trabajo
 */
export interface UpdateOrdenDTO {
  nombre?: string;
  descripcion?: string;
  fechaInicio?: Date;
  fechaFinEstimada?: Date;
  fechaFinReal?: Date;
  presupuestoEstimado?: number;
  costoReal?: number;
  porcentajeAvance?: number;
  metodoProgreso?: MetodoProgreso;
  estado?: EstadoOrden;
  prioridad?: Prioridad;
  responsableId?: string;
  clienteNombre?: string;
  proyectoNombre?: string;
}

/**
 * Filtros para listar órdenes
 */
export interface OrdenFilters {
  estado?: EstadoOrden;
  prioridad?: Prioridad;
  responsableId?: string;
  fechaDesde?: Date;
  fechaHasta?: Date;
  search?: string;
  page?: number;
  limit?: number;
}

/**
 * Estadísticas de órdenes
 */
export interface OrdenEstadisticas {
  total: number;
  pendientes: number;
  enProgreso: number;
  completadas: number;
  canceladas: number;
  porcentajeCompletado: number;
  promedioTiempoCierre: number; // en días
}

// Importar tipos relacionados
import type { Actividad } from "./actividad.types";
import type { AsignacionRecurso } from "./recurso.types";

