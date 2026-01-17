/**
 * Tipos y DTOs para el Staff de Atención
 *
 * Gestión del equipo de atención y sus estadísticas
 */

// ============================================
// ENUMS
// ============================================

export enum CargoStaff {
  MESERO = "MESERO",
  ADMINISTRADOR = "ADMINISTRADOR",
  AGENTE_COMERCIAL = "AGENTE_COMERCIAL",
  COORDINADOR_EVENTOS = "COORDINADOR_EVENTOS",
  OTRO = "OTRO",
}

export enum RolTenant {
  ADMIN = "ADMIN",
  GERENTE = "GERENTE",
  COLABORADOR = "COLABORADOR",
  VISUALIZADOR = "VISUALIZADOR",
}

// ============================================
// INTERFACES
// ============================================

export interface StaffMember {
  id: string;
  userIdPrincipal?: string;
  email: string;
  nombre: string;
  rol: RolTenant;
  telefono?: string;
  cargo?: CargoStaff;
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export interface StaffStatistics {
  staffId: string;
  nombre: string;
  cargo?: CargoStaff;
  totalReservasGestionadas: number;
  totalEventosAtendidos: number;
  totalReservasConfirmadas: number;
  totalReservasCanceladas: number;
  tiempoPromedioGestionMinutos?: number;
  tasaExito: number; // Porcentaje de confirmadas vs total
}

// ============================================
// DTOs
// ============================================

export interface CreateStaffMemberDTO {
  email: string;
  nombre: string;
  password?: string;
  rol?: RolTenant;
  telefono?: string;
  cargo?: CargoStaff;
}

export interface UpdateStaffMemberDTO {
  nombre?: string;
  rol?: RolTenant;
  telefono?: string;
  cargo?: CargoStaff;
  activo?: boolean;
}

export interface FilterStaffDTO {
  cargo?: CargoStaff;
  rol?: RolTenant;
  activo?: boolean;
  search?: string;
}

export interface FilterStaffStatisticsDTO {
  staffId?: string;
  fechaInicio?: Date;
  fechaFin?: Date;
  periodo?: "semanal" | "mensual" | "anual";
}

// ============================================
// RESPONSE TYPES
// ============================================

export interface StaffWithStatistics extends StaffMember {
  statistics?: StaffStatistics;
}

export interface StaffStatisticsReport {
  periodo: string;
  fechaInicio: Date;
  fechaFin: Date;
  staff: StaffStatistics[];
  totales: {
    totalReservas: number;
    totalEventos: number;
    totalConfirmadas: number;
    totalCanceladas: number;
    tasaExitoGlobal: number;
  };
}
