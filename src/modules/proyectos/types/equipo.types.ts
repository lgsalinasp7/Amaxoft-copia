/**
 * Tipos para Equipos del Proyecto
 */

import { BaseEntity } from "./proyecto.types";

// ============================================
// ENUMS
// ============================================

export enum TipoEquipo {
  ADMINISTRATIVO = "ADMINISTRATIVO",
  TECNICO = "TECNICO",
  DESARROLLO = "DESARROLLO",
  ASESORES = "ASESORES",
  CONTRATISTAS = "CONTRATISTAS",
}

export enum RolScrum {
  PRODUCT_OWNER = "PRODUCT_OWNER",
  SCRUM_MASTER = "SCRUM_MASTER",
  DEVELOPER = "DEVELOPER",
  STAKEHOLDER = "STAKEHOLDER",
}

// ============================================
// EQUIPO
// ============================================

export interface EquipoProyecto extends BaseEntity {
  proyectoId: string;
  nombre: string;
  descripcion?: string | null;
  tipoEquipo: TipoEquipo;
}

// ============================================
// MIEMBRO DEL EQUIPO
// ============================================

export interface MiembroEquipo extends BaseEntity {
  equipoId: string;
  usuarioId: string;
  rolScrum: RolScrum;
  dedicacion: number; // Porcentaje 0-100
  fechaIngreso: Date;
  fechaSalida?: Date | null;
  activo: boolean;
  emailContacto?: string | null;
  telefonoContacto?: string | null;
  slackId?: string | null;
  teamsId?: string | null;
}

// ============================================
// DTOs
// ============================================

export interface CreateEquipoDTO {
  proyectoId: string;
  nombre: string;
  descripcion?: string;
  tipoEquipo: TipoEquipo;
}

export interface UpdateEquipoDTO {
  nombre?: string;
  descripcion?: string;
  tipoEquipo?: TipoEquipo;
}

export interface CreateMiembroDTO {
  equipoId: string;
  usuarioId: string;
  rolScrum: RolScrum;
  dedicacion?: number;
  emailContacto?: string;
  telefonoContacto?: string;
  slackId?: string;
  teamsId?: string;
}

export interface UpdateMiembroDTO {
  rolScrum?: RolScrum;
  dedicacion?: number;
  activo?: boolean;
  fechaSalida?: Date;
  emailContacto?: string;
  telefonoContacto?: string;
  slackId?: string;
  teamsId?: string;
}

// ============================================
// EQUIPO CON RELACIONES
// ============================================

export interface EquipoConMiembros extends EquipoProyecto {
  miembros: MiembroConUsuario[];
}

export interface MiembroConUsuario extends MiembroEquipo {
  usuario: {
    id: string;
    nombre: string;
    email: string;
    cargo?: string;
    telefono?: string;
  };
}

// ============================================
// RESUMEN DE CAPACIDAD
// ============================================

export interface CapacidadEquipo {
  equipoId: string;
  equipoNombre: string;
  totalMiembros: number;
  miembrosActivos: number;
  capacidadHorasSemana: number;
  rolesScrumDistribucion: Record<RolScrum, number>;
}

export interface CapacidadProyecto {
  proyectoId: string;
  equipos: CapacidadEquipo[];
  totalMiembros: number;
  capacidadTotalHorasSemana: number;
  tieneProductOwner: boolean;
  tieneScrumMaster: boolean;
}
