/**
 * Tipos y DTOs para el módulo de Reservas ADM
 *
 * Sistema de gestión de reservas de mesas y eventos
 */

// ============================================
// ENUMS
// ============================================

export enum TipoReserva {
  MESA = "MESA",
  EVENTO = "EVENTO",
}

export enum EstadoReserva {
  COTIZADO = "COTIZADO",
  CONFIRMADO = "CONFIRMADO",
  ANTICIPO_PAGADO = "ANTICIPO_PAGADO",
  CIERRE_TERMINACION = "CIERRE_TERMINACION",
  CIERRE_CANCELACION = "CIERRE_CANCELACION",
}

export enum EstadoFinalHistorico {
  EJECUTADO = "EJECUTADO",
  CANCELADO = "CANCELADO",
}

export enum TipoNovedad {
  COMENTARIO = "COMENTARIO",
  AVANCE = "AVANCE",
  CAMBIO = "CAMBIO",
  COMPROMISO = "COMPROMISO",
}

export enum TipoEvidencia {
  IMAGEN = "IMAGEN",
  DOCUMENTO = "DOCUMENTO",
  COMENTARIO_CLIENTE = "COMENTARIO_CLIENTE",
  COMENTARIO_ADMIN = "COMENTARIO_ADMIN",
  COMENTARIO_GESTOR = "COMENTARIO_GESTOR",
}

export enum OrigenEvidencia {
  CLIENTE = "CLIENTE",
  ADMINISTRADOR = "ADMINISTRADOR",
  GESTOR_COMERCIAL = "GESTOR_COMERCIAL",
}

export enum OrigenCargaHistorica {
  MANUAL = "MANUAL",
  EXCEL = "EXCEL",
}

// ============================================
// INTERFACES BASE
// ============================================

export interface MotivoReserva {
  id: string;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  orden: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Reserva {
  id: string;
  numero: string;
  tipoReserva: TipoReserva;

  // Cliente/Responsable
  nombreResponsable: string;
  telefonoResponsable: string;
  emailResponsable?: string;

  // Información empresarial
  nitEmpresa?: string;
  nombreEmpresa?: string;

  // Fecha y hora
  fecha: Date;
  horaInicio: string;
  horaFin?: string;
  duracionMinutos: number;

  // Personas
  numeroPersonas: number;

  // Motivo
  motivoId?: string;
  motivo?: MotivoReserva;

  // Estado
  estado: EstadoReserva;

  // Información operativa
  musicaEnVivo: boolean;
  dj: boolean;
  decoracion?: string;
  terceroDecoracion?: string;

  // Notas
  notasCliente?: string;
  notasInternas?: string;

  // Menú del evento
  menuEventoId?: string;

  // Gestión
  creadaPorId?: string;
  atendidaPorId?: string;
  agenteComercialId?: string;

  // Anticipo
  anticipoPagado: boolean;
  montoAnticipo?: number;
  fechaAnticipo?: Date;

  // Cancelación
  canceladaAt?: Date;
  motivoCancelacion?: string;

  // Cierre
  cerradaAt?: Date;
  motivoCierre?: string;

  createdAt: Date;
  updatedAt: Date;
}

export interface ReservaHistorica {
  id: string;
  tipoReserva: TipoReserva;

  nombreResponsable: string;
  telefonoResponsable: string;
  emailResponsable?: string;

  nitEmpresa?: string;
  nombreEmpresa?: string;

  fecha: Date;
  hora: string;
  numeroPersonas: number;

  motivoId?: string;
  motivoTexto?: string;

  estadoFinal: EstadoFinalHistorico;

  musicaEnVivo: boolean;
  dj: boolean;
  decoracion?: string;

  comentarios?: string;

  origenCarga: OrigenCargaHistorica;
  importacionId?: string;
  cargadoPorId?: string;
  fechaCarga: Date;

  createdAt: Date;
  updatedAt: Date;
}

export interface Novedad {
  id: string;
  reservaId: string;
  tipo: TipoNovedad;
  contenido: string;
  fechaCompromiso?: Date;
  cumplido: boolean;
  creadoPorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Evidencia {
  id: string;
  reservaId: string;
  tipo: TipoEvidencia;
  url: string;
  nombre?: string;
  descripcion?: string;
  origen: OrigenEvidencia;
  createdAt: Date;
}

// ============================================
// DTOs - CREATE
// ============================================

export interface CreateReservaDTO {
  tipoReserva: TipoReserva;
  nombreResponsable: string;
  telefonoResponsable: string;
  emailResponsable?: string;
  nitEmpresa?: string;
  nombreEmpresa?: string;
  fecha: Date;
  horaInicio: string;
  horaFin?: string;
  duracionMinutos?: number;
  numeroPersonas: number;
  motivoId?: string;
  musicaEnVivo?: boolean;
  dj?: boolean;
  decoracion?: string;
  terceroDecoracion?: string;
  notasCliente?: string;
  notasInternas?: string;
  menuEventoId?: string;
  agenteComercialId?: string;
}

export interface CreateReservaHistoricaDTO {
  tipoReserva: TipoReserva;
  nombreResponsable: string;
  telefonoResponsable: string;
  emailResponsable?: string;
  nitEmpresa?: string;
  nombreEmpresa?: string;
  fecha: Date;
  hora: string;
  numeroPersonas: number;
  motivoId?: string;
  motivoTexto?: string;
  estadoFinal: EstadoFinalHistorico;
  musicaEnVivo?: boolean;
  dj?: boolean;
  decoracion?: string;
  comentarios?: string;
  origenCarga?: OrigenCargaHistorica;
  importacionId?: string;
}

export interface CreateNovedadDTO {
  reservaId: string;
  tipo: TipoNovedad;
  contenido: string;
  fechaCompromiso?: Date;
}

export interface CreateEvidenciaDTO {
  reservaId: string;
  tipo: TipoEvidencia;
  url: string;
  nombre?: string;
  descripcion?: string;
  origen: OrigenEvidencia;
}

export interface CreateMotivoReservaDTO {
  nombre: string;
  descripcion?: string;
  orden?: number;
}

// ============================================
// DTOs - UPDATE
// ============================================

export interface UpdateReservaDTO {
  nombreResponsable?: string;
  telefonoResponsable?: string;
  emailResponsable?: string;
  nitEmpresa?: string;
  nombreEmpresa?: string;
  fecha?: Date;
  horaInicio?: string;
  horaFin?: string;
  duracionMinutos?: number;
  numeroPersonas?: number;
  motivoId?: string;
  musicaEnVivo?: boolean;
  dj?: boolean;
  decoracion?: string;
  terceroDecoracion?: string;
  notasCliente?: string;
  notasInternas?: string;
  menuEventoId?: string;
  atendidaPorId?: string;
  agenteComercialId?: string;
}

export interface UpdateEstadoReservaDTO {
  estado: EstadoReserva;
  montoAnticipo?: number;
  motivoCancelacion?: string;
  motivoCierre?: string;
}

export interface UpdateMotivoReservaDTO {
  nombre?: string;
  descripcion?: string;
  activo?: boolean;
  orden?: number;
}

// ============================================
// DTOs - FILTERS
// ============================================

export interface FilterReservasDTO {
  tipoReserva?: TipoReserva;
  estado?: EstadoReserva;
  motivoId?: string;
  fechaInicio?: Date;
  fechaFin?: Date;
  agenteComercialId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface FilterReservasHistoricasDTO {
  tipoReserva?: TipoReserva;
  estadoFinal?: EstadoFinalHistorico;
  motivoId?: string;
  fechaInicio?: Date;
  fechaFin?: Date;
  origenCarga?: OrigenCargaHistorica;
  page?: number;
  pageSize?: number;
}

// ============================================
// RESPONSE TYPES
// ============================================

export interface ReservaConRelaciones extends Reserva {
  motivo?: MotivoReserva;
  novedades?: Novedad[];
  evidencias?: Evidencia[];
  creadaPor?: { id: string; nombre: string };
  atendidaPor?: { id: string; nombre: string };
  agenteComercial?: { id: string; nombre: string };
}

export interface PaginatedReservasResponse {
  data: ReservaConRelaciones[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginatedReservasHistoricasResponse {
  data: ReservaHistorica[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
