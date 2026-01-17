/**
 * Repository para Reservas
 *
 * Acceso a datos para reservas actuales e históricas
 */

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
  EstadoReserva,
} from "../types";

// ============================================
// TIPOS INTERNOS (para trabajar con Prisma del tenant)
// ============================================

// Este tipo representa el cliente Prisma del tenant
// En producción, se inyecta el PrismaClient específico del tenant
type TenantPrismaClient = {
  reserva: {
    create: (args: unknown) => Promise<Reserva>;
    findUnique: (args: unknown) => Promise<Reserva | null>;
    findMany: (args: unknown) => Promise<Reserva[]>;
    update: (args: unknown) => Promise<Reserva>;
    delete: (args: unknown) => Promise<Reserva>;
    count: (args: unknown) => Promise<number>;
  };
  reservaHistorica: {
    create: (args: unknown) => Promise<ReservaHistorica>;
    createMany: (args: unknown) => Promise<{ count: number }>;
    findMany: (args: unknown) => Promise<ReservaHistorica[]>;
    count: (args: unknown) => Promise<number>;
  };
  motivoReserva: {
    create: (args: unknown) => Promise<MotivoReserva>;
    findUnique: (args: unknown) => Promise<MotivoReserva | null>;
    findMany: (args: unknown) => Promise<MotivoReserva[]>;
    update: (args: unknown) => Promise<MotivoReserva>;
    delete: (args: unknown) => Promise<MotivoReserva>;
  };
  novedad: {
    create: (args: unknown) => Promise<Novedad>;
    findMany: (args: unknown) => Promise<Novedad[]>;
  };
  evidencia: {
    create: (args: unknown) => Promise<Evidencia>;
    findMany: (args: unknown) => Promise<Evidencia[]>;
  };
  historialReserva: {
    create: (args: unknown) => Promise<unknown>;
  };
  $transaction: <T>(fn: (tx: TenantPrismaClient) => Promise<T>) => Promise<T>;
};

// ============================================
// RESERVA REPOSITORY
// ============================================

export class ReservaRepository {
  constructor(private prisma: TenantPrismaClient) {}

  /**
   * Genera el siguiente número de reserva
   */
  async generateNumero(): Promise<string> {
    const lastReserva = await this.prisma.reserva.findMany({
      orderBy: { numero: "desc" },
      take: 1,
      select: { numero: true },
    } as unknown);

    const reservas = lastReserva as { numero: string }[];
    if (reservas.length === 0) {
      return "RES-000001";
    }

    const lastNumber = parseInt(reservas[0].numero.replace("RES-", ""), 10);
    const nextNumber = lastNumber + 1;
    return `RES-${nextNumber.toString().padStart(6, "0")}`;
  }

  /**
   * Crear una nueva reserva
   */
  async create(data: CreateReservaDTO, creadaPorId?: string): Promise<Reserva> {
    const numero = await this.generateNumero();

    return this.prisma.reserva.create({
      data: {
        numero,
        tipoReserva: data.tipoReserva,
        nombreResponsable: data.nombreResponsable,
        telefonoResponsable: data.telefonoResponsable,
        emailResponsable: data.emailResponsable,
        nitEmpresa: data.nitEmpresa,
        nombreEmpresa: data.nombreEmpresa,
        fecha: data.fecha,
        horaInicio: data.horaInicio,
        horaFin: data.horaFin,
        duracionMinutos: data.duracionMinutos || 120,
        numeroPersonas: data.numeroPersonas,
        motivoId: data.motivoId,
        musicaEnVivo: data.musicaEnVivo || false,
        dj: data.dj || false,
        decoracion: data.decoracion,
        terceroDecoracion: data.terceroDecoracion,
        notasCliente: data.notasCliente,
        notasInternas: data.notasInternas,
        menuEventoId: data.menuEventoId,
        agenteComercialId: data.agenteComercialId,
        creadaPorId,
        estado: "COTIZADO",
      },
    } as unknown) as Promise<Reserva>;
  }

  /**
   * Buscar reserva por ID con relaciones
   */
  async findById(id: string): Promise<ReservaConRelaciones | null> {
    return this.prisma.reserva.findUnique({
      where: { id },
      include: {
        motivo: true,
        novedades: {
          orderBy: { createdAt: "desc" },
        },
        evidencias: {
          orderBy: { createdAt: "desc" },
        },
        creadaPor: {
          select: { id: true, nombre: true },
        },
        atendidaPor: {
          select: { id: true, nombre: true },
        },
        agenteComercial: {
          select: { id: true, nombre: true },
        },
      },
    } as unknown) as Promise<ReservaConRelaciones | null>;
  }

  /**
   * Buscar reserva por número
   */
  async findByNumero(numero: string): Promise<Reserva | null> {
    return this.prisma.reserva.findUnique({
      where: { numero },
    } as unknown) as Promise<Reserva | null>;
  }

  /**
   * Listar reservas con filtros y paginación
   */
  async findMany(filters: FilterReservasDTO): Promise<{
    data: ReservaConRelaciones[];
    total: number;
  }> {
    const {
      tipoReserva,
      estado,
      motivoId,
      fechaInicio,
      fechaFin,
      agenteComercialId,
      search,
      page = 1,
      pageSize = 20,
    } = filters;

    const where: Record<string, unknown> = {};

    if (tipoReserva) where.tipoReserva = tipoReserva;
    if (estado) where.estado = estado;
    if (motivoId) where.motivoId = motivoId;
    if (agenteComercialId) where.agenteComercialId = agenteComercialId;

    if (fechaInicio || fechaFin) {
      where.fecha = {};
      if (fechaInicio) (where.fecha as Record<string, unknown>).gte = fechaInicio;
      if (fechaFin) (where.fecha as Record<string, unknown>).lte = fechaFin;
    }

    if (search) {
      where.OR = [
        { nombreResponsable: { contains: search, mode: "insensitive" } },
        { telefonoResponsable: { contains: search } },
        { numero: { contains: search, mode: "insensitive" } },
        { nombreEmpresa: { contains: search, mode: "insensitive" } },
      ];
    }

    const skip = (page - 1) * pageSize;

    const [data, total] = await Promise.all([
      this.prisma.reserva.findMany({
        where,
        include: {
          motivo: true,
          creadaPor: { select: { id: true, nombre: true } },
          atendidaPor: { select: { id: true, nombre: true } },
          agenteComercial: { select: { id: true, nombre: true } },
        },
        orderBy: [{ fecha: "desc" }, { horaInicio: "asc" }],
        skip,
        take: pageSize,
      } as unknown),
      this.prisma.reserva.count({ where } as unknown),
    ]);

    return {
      data: data as ReservaConRelaciones[],
      total,
    };
  }

  /**
   * Obtener reservas por fecha (para calendario)
   */
  async findByFecha(fecha: Date): Promise<ReservaConRelaciones[]> {
    const startOfDay = new Date(fecha);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(fecha);
    endOfDay.setHours(23, 59, 59, 999);

    return this.prisma.reserva.findMany({
      where: {
        fecha: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        motivo: true,
        agenteComercial: { select: { id: true, nombre: true } },
      },
      orderBy: { horaInicio: "asc" },
    } as unknown) as Promise<ReservaConRelaciones[]>;
  }

  /**
   * Obtener reservas por rango de fechas (para calendario mensual)
   */
  async findByRangoFechas(fechaInicio: Date, fechaFin: Date): Promise<ReservaConRelaciones[]> {
    return this.prisma.reserva.findMany({
      where: {
        fecha: {
          gte: fechaInicio,
          lte: fechaFin,
        },
      },
      include: {
        motivo: true,
        agenteComercial: { select: { id: true, nombre: true } },
      },
      orderBy: [{ fecha: "asc" }, { horaInicio: "asc" }],
    } as unknown) as Promise<ReservaConRelaciones[]>;
  }

  /**
   * Actualizar una reserva
   */
  async update(id: string, data: UpdateReservaDTO): Promise<Reserva> {
    return this.prisma.reserva.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    } as unknown) as Promise<Reserva>;
  }

  /**
   * Cambiar estado de una reserva
   */
  async updateEstado(
    id: string,
    data: UpdateEstadoReservaDTO,
    usuarioId?: string
  ): Promise<Reserva> {
    const reserva = await this.findById(id);
    if (!reserva) {
      throw new Error("Reserva no encontrada");
    }

    const estadoAnterior = reserva.estado;
    const updateData: Record<string, unknown> = {
      estado: data.estado,
      updatedAt: new Date(),
    };

    // Campos específicos según el estado
    if (data.estado === "ANTICIPO_PAGADO" && data.montoAnticipo) {
      updateData.anticipoPagado = true;
      updateData.montoAnticipo = data.montoAnticipo;
      updateData.fechaAnticipo = new Date();
    }

    if (data.estado === "CIERRE_CANCELACION") {
      updateData.canceladaAt = new Date();
      updateData.motivoCancelacion = data.motivoCancelacion;
    }

    if (data.estado === "CIERRE_TERMINACION") {
      updateData.cerradaAt = new Date();
      updateData.motivoCierre = data.motivoCierre;
    }

    // Actualizar reserva y registrar historial en transacción
    return this.prisma.$transaction(async (tx) => {
      const updated = (await tx.reserva.update({
        where: { id },
        data: updateData,
      } as unknown)) as Reserva;

      // Registrar en historial
      await tx.historialReserva.create({
        data: {
          reservaId: id,
          accion: "ESTADO_CAMBIADO",
          estadoAnterior,
          estadoNuevo: data.estado,
          descripcion: `Estado cambiado de ${estadoAnterior} a ${data.estado}`,
          usuarioId,
        },
      } as unknown);

      return updated;
    });
  }

  /**
   * Eliminar una reserva (soft delete no implementado, eliminación real)
   */
  async delete(id: string): Promise<Reserva> {
    return this.prisma.reserva.delete({
      where: { id },
    } as unknown) as Promise<Reserva>;
  }

  /**
   * Contar reservas por estado
   */
  async countByEstado(estado: EstadoReserva): Promise<number> {
    return this.prisma.reserva.count({
      where: { estado },
    } as unknown);
  }
}

// ============================================
// RESERVA HISTORICA REPOSITORY
// ============================================

export class ReservaHistoricaRepository {
  constructor(private prisma: TenantPrismaClient) {}

  /**
   * Crear una reserva histórica (carga manual)
   */
  async create(
    data: CreateReservaHistoricaDTO,
    cargadoPorId?: string
  ): Promise<ReservaHistorica> {
    return this.prisma.reservaHistorica.create({
      data: {
        tipoReserva: data.tipoReserva,
        nombreResponsable: data.nombreResponsable,
        telefonoResponsable: data.telefonoResponsable,
        emailResponsable: data.emailResponsable,
        nitEmpresa: data.nitEmpresa,
        nombreEmpresa: data.nombreEmpresa,
        fecha: data.fecha,
        hora: data.hora,
        numeroPersonas: data.numeroPersonas,
        motivoId: data.motivoId,
        motivoTexto: data.motivoTexto,
        estadoFinal: data.estadoFinal,
        musicaEnVivo: data.musicaEnVivo || false,
        dj: data.dj || false,
        decoracion: data.decoracion,
        comentarios: data.comentarios,
        origenCarga: data.origenCarga || "MANUAL",
        importacionId: data.importacionId,
        cargadoPorId,
      },
    } as unknown) as Promise<ReservaHistorica>;
  }

  /**
   * Crear múltiples reservas históricas (carga masiva Excel)
   */
  async createMany(
    data: CreateReservaHistoricaDTO[],
    importacionId: string,
    cargadoPorId?: string
  ): Promise<number> {
    const result = await this.prisma.reservaHistorica.createMany({
      data: data.map((item) => ({
        tipoReserva: item.tipoReserva,
        nombreResponsable: item.nombreResponsable,
        telefonoResponsable: item.telefonoResponsable,
        emailResponsable: item.emailResponsable,
        nitEmpresa: item.nitEmpresa,
        nombreEmpresa: item.nombreEmpresa,
        fecha: item.fecha,
        hora: item.hora,
        numeroPersonas: item.numeroPersonas,
        motivoId: item.motivoId,
        motivoTexto: item.motivoTexto,
        estadoFinal: item.estadoFinal,
        musicaEnVivo: item.musicaEnVivo || false,
        dj: item.dj || false,
        decoracion: item.decoracion,
        comentarios: item.comentarios,
        origenCarga: "EXCEL",
        importacionId,
        cargadoPorId,
      })),
      skipDuplicates: true,
    } as unknown);

    return result.count;
  }

  /**
   * Listar reservas históricas con filtros
   */
  async findMany(filters: FilterReservasHistoricasDTO): Promise<{
    data: ReservaHistorica[];
    total: number;
  }> {
    const {
      tipoReserva,
      estadoFinal,
      motivoId,
      fechaInicio,
      fechaFin,
      origenCarga,
      page = 1,
      pageSize = 20,
    } = filters;

    const where: Record<string, unknown> = {};

    if (tipoReserva) where.tipoReserva = tipoReserva;
    if (estadoFinal) where.estadoFinal = estadoFinal;
    if (motivoId) where.motivoId = motivoId;
    if (origenCarga) where.origenCarga = origenCarga;

    if (fechaInicio || fechaFin) {
      where.fecha = {};
      if (fechaInicio) (where.fecha as Record<string, unknown>).gte = fechaInicio;
      if (fechaFin) (where.fecha as Record<string, unknown>).lte = fechaFin;
    }

    const skip = (page - 1) * pageSize;

    const [data, total] = await Promise.all([
      this.prisma.reservaHistorica.findMany({
        where,
        include: {
          motivo: true,
        },
        orderBy: { fecha: "desc" },
        skip,
        take: pageSize,
      } as unknown),
      this.prisma.reservaHistorica.count({ where } as unknown),
    ]);

    return {
      data: data as ReservaHistorica[],
      total,
    };
  }
}

// ============================================
// MOTIVO RESERVA REPOSITORY
// ============================================

export class MotivoReservaRepository {
  constructor(private prisma: TenantPrismaClient) {}

  async create(data: CreateMotivoReservaDTO): Promise<MotivoReserva> {
    return this.prisma.motivoReserva.create({
      data: {
        nombre: data.nombre,
        descripcion: data.descripcion,
        orden: data.orden || 0,
      },
    } as unknown) as Promise<MotivoReserva>;
  }

  async findById(id: string): Promise<MotivoReserva | null> {
    return this.prisma.motivoReserva.findUnique({
      where: { id },
    } as unknown) as Promise<MotivoReserva | null>;
  }

  async findByNombre(nombre: string): Promise<MotivoReserva | null> {
    return this.prisma.motivoReserva.findUnique({
      where: { nombre },
    } as unknown) as Promise<MotivoReserva | null>;
  }

  async findAll(soloActivos = true): Promise<MotivoReserva[]> {
    const where = soloActivos ? { activo: true } : {};
    return this.prisma.motivoReserva.findMany({
      where,
      orderBy: { orden: "asc" },
    } as unknown) as Promise<MotivoReserva[]>;
  }

  async update(id: string, data: UpdateMotivoReservaDTO): Promise<MotivoReserva> {
    return this.prisma.motivoReserva.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    } as unknown) as Promise<MotivoReserva>;
  }

  async delete(id: string): Promise<MotivoReserva> {
    return this.prisma.motivoReserva.delete({
      where: { id },
    } as unknown) as Promise<MotivoReserva>;
  }
}

// ============================================
// NOVEDAD REPOSITORY
// ============================================

export class NovedadRepository {
  constructor(private prisma: TenantPrismaClient) {}

  async create(data: CreateNovedadDTO, creadoPorId: string): Promise<Novedad> {
    return this.prisma.novedad.create({
      data: {
        reservaId: data.reservaId,
        tipo: data.tipo,
        contenido: data.contenido,
        fechaCompromiso: data.fechaCompromiso,
        creadoPorId,
      },
    } as unknown) as Promise<Novedad>;
  }

  async findByReserva(reservaId: string): Promise<Novedad[]> {
    return this.prisma.novedad.findMany({
      where: { reservaId },
      include: {
        creadoPor: { select: { id: true, nombre: true } },
      },
      orderBy: { createdAt: "desc" },
    } as unknown) as Promise<Novedad[]>;
  }
}

// ============================================
// EVIDENCIA REPOSITORY
// ============================================

export class EvidenciaRepository {
  constructor(private prisma: TenantPrismaClient) {}

  async create(data: CreateEvidenciaDTO): Promise<Evidencia> {
    return this.prisma.evidencia.create({
      data: {
        reservaId: data.reservaId,
        tipo: data.tipo,
        url: data.url,
        nombre: data.nombre,
        descripcion: data.descripcion,
        origen: data.origen,
      },
    } as unknown) as Promise<Evidencia>;
  }

  async findByReserva(reservaId: string): Promise<Evidencia[]> {
    return this.prisma.evidencia.findMany({
      where: { reservaId },
      orderBy: { createdAt: "desc" },
    } as unknown) as Promise<Evidencia[]>;
  }
}
