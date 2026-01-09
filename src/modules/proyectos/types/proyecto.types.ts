/**
 * Tipos para el módulo de Proyectos (Dual: Sencillo/Scrum)
 */

// ============================================
// ENUMS (espejo de Prisma para uso en frontend)
// ============================================

export enum MetodoGestionProyecto {
  SENCILLO = "SENCILLO",
  SCRUM = "SCRUM",
}

export enum EstadoProyecto {
  PLANIFICACION = "PLANIFICACION",
  EN_PROGRESO = "EN_PROGRESO",
  EN_PAUSA = "EN_PAUSA",
  COMPLETADO = "COMPLETADO",
  CANCELADO = "CANCELADO",
}

export enum Prioridad {
  BAJA = "BAJA",
  MEDIA = "MEDIA",
  ALTA = "ALTA",
  URGENTE = "URGENTE",
}

// ============================================
// INTERFACES BASE
// ============================================

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// PROYECTO
// ============================================

export interface Proyecto extends BaseEntity {
  metodoGestion: MetodoGestionProyecto;
  nombre: string;
  descripcion?: string | null;
  codigo?: string | null;

  // Fechas
  fechaInicio?: Date | null;
  fechaFinEstimada?: Date | null;
  fechaFinReal?: Date | null;

  // Presupuesto
  presupuestoEstimado?: number | null;
  costoReal?: number | null;

  // Progreso
  porcentajeAvance: number;

  // Estado
  estado: EstadoProyecto;
  prioridad: Prioridad;

  // Cliente
  clienteNombre?: string | null;
  clienteEmail?: string | null;
  clienteTelefono?: string | null;

  // Relación con OrdenTrabajo (modo sencillo)
  ordenTrabajoId?: string | null;

  // Campos Scrum
  objetivoProyecto?: string | null;
  visionProducto?: string | null;
}

// ============================================
// DTOs
// ============================================

export interface CreateProyectoDTO {
  metodoGestion: MetodoGestionProyecto;
  nombre: string;
  descripcion?: string;
  fechaInicio?: Date;
  fechaFinEstimada?: Date;
  presupuestoEstimado?: number;
  prioridad?: Prioridad;
  clienteNombre?: string;
  clienteEmail?: string;
  clienteTelefono?: string;
  objetivoProyecto?: string;
  visionProducto?: string;
}

export interface UpdateProyectoDTO {
  nombre?: string;
  descripcion?: string;
  fechaInicio?: Date;
  fechaFinEstimada?: Date;
  fechaFinReal?: Date;
  presupuestoEstimado?: number;
  costoReal?: number;
  porcentajeAvance?: number;
  estado?: EstadoProyecto;
  prioridad?: Prioridad;
  clienteNombre?: string;
  clienteEmail?: string;
  clienteTelefono?: string;
  objetivoProyecto?: string;
  visionProducto?: string;
}

// ============================================
// FILTROS Y PAGINACIÓN
// ============================================

export interface ProyectoFilters {
  metodoGestion?: MetodoGestionProyecto;
  estado?: EstadoProyecto;
  prioridad?: Prioridad;
  search?: string;
  fechaDesde?: Date;
  fechaHasta?: Date;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
}

// ============================================
// PROYECTO CON RELACIONES
// ============================================

export interface ProyectoConRelaciones extends Proyecto {
  equipos?: EquipoResumen[];
  sprints?: SprintResumen[];
  productBacklogCount?: number;
  leccionesCount?: number;
  documentosCount?: number;
}

export interface EquipoResumen {
  id: string;
  nombre: string;
  tipoEquipo: string;
  miembrosCount: number;
}

export interface SprintResumen {
  id: string;
  numero: number;
  nombre: string;
  estado: string;
  fechaInicio: Date;
  fechaFin: Date;
}

// ============================================
// ESTADÍSTICAS DEL PROYECTO
// ============================================

export interface ProyectoStats {
  totalProyectos: number;
  proyectosPorEstado: Record<EstadoProyecto, number>;
  proyectosPorMetodo: Record<MetodoGestionProyecto, number>;
  promedioAvance: number;
  proyectosAtrasados: number;
}

// ============================================
// DASHBOARD DEL PROYECTO
// ============================================

export interface ProyectoDashboardData {
  proyecto: ProyectoConRelaciones;
  estadisticas: {
    tareasCompletadas: number;
    tareasTotal: number;
    horasRegistradas: number;
    horasEstimadas: number;
    presupuestoUsado: number;
    diasRestantes: number;
  };
  actividadReciente: ActividadReciente[];
  proximasActividades: ProximaActividad[];
}

export interface ActividadReciente {
  id: string;
  tipo: string;
  descripcion: string;
  fecha: Date;
  usuario?: string;
}

export interface ProximaActividad {
  id: string;
  nombre: string;
  fechaLimite: Date;
  asignadoA?: string;
  prioridad: string;
}
