/**
 * Tipos e interfaces para Recursos
 */

import type { BaseEntity } from "@/shared/types";

/**
 * Tipo de recurso
 */
export type TipoRecurso = "HUMANO" | "MATERIAL";

/**
 * Rol del recurso humano en el proyecto
 */
export type RolRecurso = "LIDER" | "COLABORADOR" | "REVISOR" | "APOYO";

/**
 * Disponibilidad del recurso
 */
export type DisponibilidadRecursoHumano = "DISPONIBLE" | "PARCIAL" | "NO_DISPONIBLE";

/**
 * Modelo de Recurso Humano
 */
export interface RecursoHumano extends BaseEntity {
  // Referencia al usuario (puede ser del tenant o externo)
  userIdPrincipal?: string | null;
  usuarioId?: string | null; // Alias para compatibilidad

  // Información básica
  nombre: string;
  email?: string | null;
  telefono?: string | null;
  cargo?: string | null;

  // Disponibilidad
  horasSemanales: number; // Horas disponibles por semana
  costoHora?: number | null; // Costo por hora
  disponibilidad?: DisponibilidadRecursoHumano; // Estado de disponibilidad

  // Estado
  activo: boolean;

  // Habilidades/Tags
  habilidades?: string[];
}

/**
 * Modelo de Recurso Material
 */
export interface RecursoMaterial extends BaseEntity {
  // Información básica
  nombre: string;
  descripcion?: string | null;
  codigo?: string | null;

  // Inventario
  cantidad: number;
  stock?: number; // Alias para compatibilidad
  unidadMedida: string; // "UND", "KG", "LT", "MT", etc.
  cantidadMinima: number; // Stock mínimo

  // Costos
  costoUnitario?: number | null;

  // Categoría
  categoria?: string | null;

  // Estado
  activo: boolean;
}

/**
 * Asignación de recurso a una orden de trabajo
 */
export interface AsignacionRecurso extends BaseEntity {
  ordenTrabajoId: string;
  actividadId?: string | null;

  // Tipo de recurso
  tipoRecurso: TipoRecurso;
  recursoId: string; // ID del RecursoHumano o RecursoMaterial

  // Para recursos humanos
  rol?: RolRecurso | null;
  horasAsignadas?: number | null;
  horasUsadas?: number | null;

  // Para recursos materiales
  cantidadAsignada?: number | null;
  cantidadUsada?: number | null;

  // Costos
  costoEstimado?: number | null;
  costoReal?: number | null;

  // Información del recurso (cuando se incluye)
  recursoNombre?: string;
}

/**
 * Registro de horas trabajadas
 */
export interface RegistroHoras extends BaseEntity {
  actividadId: string;
  usuarioId: string;
  usuarioNombre: string;

  // Tiempo
  fecha: Date;
  horaInicio?: string | null; // "09:00"
  horaFin?: string | null; // "17:00"
  horasTrabajadas: number;

  // Descripción
  descripcion?: string | null;

  // Facturación
  facturable: boolean;
  costoHora?: number | null;
  costoTotal?: number | null;
}

/**
 * DTO para crear recurso humano
 */
export interface CreateRecursoHumanoDTO {
  nombre: string;
  email?: string;
  telefono?: string;
  cargo?: string;
  horasSemanales?: number;
  costoHora?: number;
  habilidades?: string[];
  userIdPrincipal?: string;
}

/**
 * DTO para crear recurso material
 */
export interface CreateRecursoMaterialDTO {
  nombre: string;
  descripcion?: string;
  codigo?: string;
  cantidad?: number;
  unidadMedida?: string;
  cantidadMinima?: number;
  costoUnitario?: number;
  categoria?: string;
}

/**
 * DTO para asignar recurso a orden
 */
export interface AsignarRecursoDTO {
  ordenTrabajoId: string;
  actividadId?: string;
  tipoRecurso: TipoRecurso;
  recursoId: string;
  rol?: RolRecurso;
  horasAsignadas?: number;
  cantidadAsignada?: number;
}

/**
 * DTO para registrar horas
 */
export interface RegistrarHorasDTO {
  actividadId: string;
  fecha: Date;
  horasTrabajadas: number;
  horaInicio?: string;
  horaFin?: string;
  descripcion?: string;
  facturable?: boolean;
}

/**
 * Resumen de disponibilidad de recursos
 */
export interface DisponibilidadRecurso {
  recursoId: string;
  nombre: string;
  horasSemanales: number;
  horasAsignadas: number;
  horasDisponibles: number;
  porcentajeOcupacion: number;
}

/**
 * Resumen de costos de orden
 */
export interface ResumenCostos {
  ordenTrabajoId: string;
  costoRecursosHumanos: number;
  costoRecursosMateriales: number;
  costoTotal: number;
  presupuesto: number;
  diferencia: number; // Positivo = bajo presupuesto, Negativo = sobre presupuesto
}

/**
 * Alias para compatibilidad
 */
export type RecursoAsignado = AsignacionRecurso;
