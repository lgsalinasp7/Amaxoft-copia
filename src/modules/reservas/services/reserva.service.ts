/**
 * Service para Reservas
 *
 * Lógica de negocio para gestión de reservas
 */

import {
  ReservaRepository,
  ReservaHistoricaRepository,
  MotivoReservaRepository,
  NovedadRepository,
  EvidenciaRepository,
} from "../repository";

import type {
  Reserva,
  ReservaHistorica,
  MotivoReserva,
  Novedad,
  Evidencia,
  CreateReservaDTO,
  CreateReservaHistoricaDTO,
  CreateNovedadDTO,
  CreateEvidenciaDTO,
  CreateMotivoReservaDTO,
  UpdateReservaDTO,
  UpdateEstadoReservaDTO,
  UpdateMotivoReservaDTO,
  FilterReservasDTO,
  FilterReservasHistoricasDTO,
  ReservaConRelaciones,
  PaginatedReservasResponse,
  PaginatedReservasHistoricasResponse,
} from "../types";

// Import enum as value (not type-only)
import { EstadoReserva } from "../types";

// ============================================
// RESERVA SERVICE
// ============================================

export class ReservaService {
  constructor(
    private reservaRepo: ReservaRepository,
    private novedadRepo: NovedadRepository,
    private evidenciaRepo: EvidenciaRepository
  ) {}

  /**
   * Crear una nueva reserva
   */
  async crearReserva(data: CreateReservaDTO, usuarioId?: string): Promise<Reserva> {
    // Validaciones de negocio
    this.validarDatosReserva(data);

    // Crear la reserva
    const reserva = await this.reservaRepo.create(data, usuarioId);

    return reserva;
  }

  /**
   * Obtener reserva por ID
   */
  async obtenerReserva(id: string): Promise<ReservaConRelaciones | null> {
    return this.reservaRepo.findById(id);
  }

  /**
   * Obtener reserva por número
   */
  async obtenerReservaPorNumero(numero: string): Promise<Reserva | null> {
    return this.reservaRepo.findByNumero(numero);
  }

  /**
   * Listar reservas con filtros y paginación
   */
  async listarReservas(filters: FilterReservasDTO): Promise<PaginatedReservasResponse> {
    const { data, total } = await this.reservaRepo.findMany(filters);
    const page = filters.page || 1;
    const pageSize = filters.pageSize || 20;

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * Obtener reservas del día (para calendario)
   */
  async obtenerReservasDelDia(fecha: Date): Promise<ReservaConRelaciones[]> {
    return this.reservaRepo.findByFecha(fecha);
  }

  /**
   * Obtener reservas por rango de fechas (para calendario mensual)
   */
  async obtenerReservasPorRango(
    fechaInicio: Date,
    fechaFin: Date
  ): Promise<ReservaConRelaciones[]> {
    return this.reservaRepo.findByRangoFechas(fechaInicio, fechaFin);
  }

  /**
   * Actualizar una reserva
   */
  async actualizarReserva(id: string, data: UpdateReservaDTO): Promise<Reserva> {
    const reserva = await this.reservaRepo.findById(id);
    if (!reserva) {
      throw new Error("Reserva no encontrada");
    }

    // Validar que se puede editar (no cerrada/cancelada)
    if (reserva.estado === "CIERRE_TERMINACION" || reserva.estado === "CIERRE_CANCELACION") {
      throw new Error("No se puede editar una reserva cerrada o cancelada");
    }

    return this.reservaRepo.update(id, data);
  }

  /**
   * Cambiar estado de una reserva
   */
  async cambiarEstado(
    id: string,
    data: UpdateEstadoReservaDTO,
    usuarioId?: string
  ): Promise<Reserva> {
    const reserva = await this.reservaRepo.findById(id);
    if (!reserva) {
      throw new Error("Reserva no encontrada");
    }

    // Validar transición de estado
    this.validarTransicionEstado(reserva.estado as EstadoReserva, data.estado);

    // Validaciones específicas
    if (data.estado === "CIERRE_CANCELACION" && !data.motivoCancelacion) {
      throw new Error("El motivo de cancelación es obligatorio");
    }

    return this.reservaRepo.updateEstado(id, data, usuarioId);
  }

  /**
   * Agregar novedad a una reserva
   */
  async agregarNovedad(data: CreateNovedadDTO, usuarioId: string): Promise<Novedad> {
    const reserva = await this.reservaRepo.findById(data.reservaId);
    if (!reserva) {
      throw new Error("Reserva no encontrada");
    }

    return this.novedadRepo.create(data, usuarioId);
  }

  /**
   * Obtener novedades de una reserva
   */
  async obtenerNovedades(reservaId: string): Promise<Novedad[]> {
    return this.novedadRepo.findByReserva(reservaId);
  }

  /**
   * Agregar evidencia a una reserva
   */
  async agregarEvidencia(data: CreateEvidenciaDTO): Promise<Evidencia> {
    const reserva = await this.reservaRepo.findById(data.reservaId);
    if (!reserva) {
      throw new Error("Reserva no encontrada");
    }

    return this.evidenciaRepo.create(data);
  }

  /**
   * Obtener evidencias de una reserva
   */
  async obtenerEvidencias(reservaId: string): Promise<Evidencia[]> {
    return this.evidenciaRepo.findByReserva(reservaId);
  }

  /**
   * Eliminar una reserva
   */
  async eliminarReserva(id: string): Promise<Reserva> {
    const reserva = await this.reservaRepo.findById(id);
    if (!reserva) {
      throw new Error("Reserva no encontrada");
    }

    // Solo se pueden eliminar reservas en estado COTIZADO
    if (reserva.estado !== "COTIZADO") {
      throw new Error("Solo se pueden eliminar reservas en estado Cotizado");
    }

    return this.reservaRepo.delete(id);
  }

  /**
   * Validaciones de datos de reserva
   */
  private validarDatosReserva(data: CreateReservaDTO): void {
    if (!data.nombreResponsable || data.nombreResponsable.trim() === "") {
      throw new Error("El nombre del responsable es obligatorio");
    }

    if (!data.telefonoResponsable || data.telefonoResponsable.trim() === "") {
      throw new Error("El teléfono del responsable es obligatorio");
    }

    if (!data.fecha) {
      throw new Error("La fecha de la reserva es obligatoria");
    }

    if (!data.horaInicio) {
      throw new Error("La hora de inicio es obligatoria");
    }

    if (data.numeroPersonas < 1) {
      throw new Error("El número de personas debe ser al menos 1");
    }
  }

  /**
   * Validar transición de estado permitida
   */
  private validarTransicionEstado(estadoActual: EstadoReserva, nuevoEstado: EstadoReserva): void {
    const transicionesPermitidas: Record<EstadoReserva, EstadoReserva[]> = {
      [EstadoReserva.COTIZADO]: [EstadoReserva.CONFIRMADO, EstadoReserva.CIERRE_CANCELACION],
      [EstadoReserva.CONFIRMADO]: [
        EstadoReserva.ANTICIPO_PAGADO,
        EstadoReserva.CIERRE_TERMINACION,
        EstadoReserva.CIERRE_CANCELACION,
      ],
      [EstadoReserva.ANTICIPO_PAGADO]: [
        EstadoReserva.CIERRE_TERMINACION,
        EstadoReserva.CIERRE_CANCELACION,
      ],
      [EstadoReserva.CIERRE_TERMINACION]: [], // Estado final
      [EstadoReserva.CIERRE_CANCELACION]: [], // Estado final
    };

    const permitidas = transicionesPermitidas[estadoActual] || [];
    if (!permitidas.includes(nuevoEstado)) {
      throw new Error(`No se puede cambiar de estado ${estadoActual} a ${nuevoEstado}`);
    }
  }
}

// ============================================
// RESERVA HISTORICA SERVICE
// ============================================

export class ReservaHistoricaService {
  constructor(private reservaHistoricaRepo: ReservaHistoricaRepository) {}

  /**
   * Registrar una reserva histórica (carga manual)
   */
  async registrarHistorica(
    data: CreateReservaHistoricaDTO,
    usuarioId?: string
  ): Promise<ReservaHistorica> {
    this.validarDatosHistoricos(data);
    return this.reservaHistoricaRepo.create(data, usuarioId);
  }

  /**
   * Listar reservas históricas
   */
  async listarHistoricas(
    filters: FilterReservasHistoricasDTO
  ): Promise<PaginatedReservasHistoricasResponse> {
    const { data, total } = await this.reservaHistoricaRepo.findMany(filters);
    const page = filters.page || 1;
    const pageSize = filters.pageSize || 20;

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * Validar datos de reserva histórica
   */
  private validarDatosHistoricos(data: CreateReservaHistoricaDTO): void {
    if (!data.nombreResponsable || data.nombreResponsable.trim() === "") {
      throw new Error("El nombre del responsable es obligatorio");
    }

    if (!data.telefonoResponsable || data.telefonoResponsable.trim() === "") {
      throw new Error("El teléfono del responsable es obligatorio");
    }

    if (!data.fecha) {
      throw new Error("La fecha de la reserva es obligatoria");
    }

    if (!data.hora) {
      throw new Error("La hora de la reserva es obligatoria");
    }

    if (!data.estadoFinal) {
      throw new Error("El estado final es obligatorio");
    }
  }
}

// ============================================
// MOTIVO RESERVA SERVICE
// ============================================

export class MotivoReservaService {
  constructor(private motivoRepo: MotivoReservaRepository) {}

  async crearMotivo(data: CreateMotivoReservaDTO): Promise<MotivoReserva> {
    // Verificar que no exista otro con el mismo nombre
    const existente = await this.motivoRepo.findByNombre(data.nombre);
    if (existente) {
      throw new Error(`Ya existe un motivo con el nombre "${data.nombre}"`);
    }

    return this.motivoRepo.create(data);
  }

  async obtenerMotivo(id: string): Promise<MotivoReserva | null> {
    return this.motivoRepo.findById(id);
  }

  async listarMotivos(soloActivos = true): Promise<MotivoReserva[]> {
    return this.motivoRepo.findAll(soloActivos);
  }

  async actualizarMotivo(id: string, data: UpdateMotivoReservaDTO): Promise<MotivoReserva> {
    const motivo = await this.motivoRepo.findById(id);
    if (!motivo) {
      throw new Error("Motivo no encontrado");
    }

    // Si se cambia el nombre, verificar que no exista otro igual
    if (data.nombre && data.nombre !== motivo.nombre) {
      const existente = await this.motivoRepo.findByNombre(data.nombre);
      if (existente) {
        throw new Error(`Ya existe un motivo con el nombre "${data.nombre}"`);
      }
    }

    return this.motivoRepo.update(id, data);
  }

  async eliminarMotivo(id: string): Promise<MotivoReserva> {
    const motivo = await this.motivoRepo.findById(id);
    if (!motivo) {
      throw new Error("Motivo no encontrado");
    }

    return this.motivoRepo.delete(id);
  }

  async desactivarMotivo(id: string): Promise<MotivoReserva> {
    return this.motivoRepo.update(id, { activo: false });
  }

  async activarMotivo(id: string): Promise<MotivoReserva> {
    return this.motivoRepo.update(id, { activo: true });
  }
}
