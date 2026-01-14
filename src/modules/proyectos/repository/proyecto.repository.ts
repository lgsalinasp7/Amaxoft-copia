/**
 * Repository para Proyectos (Dual: Sencillo/Scrum)
 *
 * Este repository maneja la persistencia de proyectos,
 * detectando automáticamente el modo de gestión.
 */

import type {
  Proyecto,
  CreateProyectoDTO,
  UpdateProyectoDTO,
  ProyectoFilters,
  PaginatedResult,
  ProyectoConRelaciones,
  MetodoGestionProyecto,
  EstadoProyecto,
} from "../types";

// Tipo para el cliente Prisma del tenant
type TenantPrismaClient = any;

export class ProyectoRepository {
  private prisma: TenantPrismaClient;

  constructor(prismaClient: TenantPrismaClient) {
    this.prisma = prismaClient;
  }

  // ============================================
  // CRUD BÁSICO
  // ============================================

  /**
   * Crear un nuevo proyecto
   */
  async create(data: CreateProyectoDTO): Promise<Proyecto> {
    // Generar código único
    const codigo = await this.generarCodigoProyecto();

    return this.prisma.proyecto.create({
      data: {
        ...data,
        codigo,
        metodoGestion: data.metodoGestion || "SENCILLO",
        estado: "PLANIFICACION",
        porcentajeAvance: 0,
      },
    });
  }

  /**
   * Obtener proyecto por ID
   */
  async findById(id: string): Promise<Proyecto | null> {
    return this.prisma.proyecto.findUnique({
      where: { id },
    });
  }

  /**
   * Obtener proyecto por código
   */
  async findByCodigo(codigo: string): Promise<Proyecto | null> {
    return this.prisma.proyecto.findUnique({
      where: { codigo },
    });
  }

  /**
   * Obtener proyecto con todas las relaciones
   */
  async findByIdWithRelations(id: string): Promise<ProyectoConRelaciones | null> {
    const proyecto = await this.prisma.proyecto.findUnique({
      where: { id },
      include: {
        equipos: {
          include: {
            _count: {
              select: { miembros: true },
            },
          },
        },
        sprints: {
          orderBy: { numero: "asc" },
          take: 5,
        },
        _count: {
          select: {
            productBacklog: true,
            lecciones: true,
            documentos: true,
          },
        },
      },
    });

    if (!proyecto) return null;

    return {
      ...proyecto,
      equipos: proyecto.equipos.map((e: any) => ({
        id: e.id,
        nombre: e.nombre,
        tipoEquipo: e.tipoEquipo,
        miembrosCount: e._count.miembros,
      })),
      sprints: proyecto.sprints.map((s: any) => ({
        id: s.id,
        numero: s.numero,
        nombre: s.nombre,
        estado: s.estado,
        fechaInicio: s.fechaInicio,
        fechaFin: s.fechaFin,
      })),
      productBacklogCount: proyecto._count.productBacklog,
      leccionesCount: proyecto._count.lecciones,
      documentosCount: proyecto._count.documentos,
    };
  }

  /**
   * Actualizar proyecto
   */
  async update(id: string, data: UpdateProyectoDTO): Promise<Proyecto> {
    return this.prisma.proyecto.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Eliminar proyecto
   */
  async delete(id: string): Promise<void> {
    await this.prisma.proyecto.delete({
      where: { id },
    });
  }

  // ============================================
  // LISTADOS Y FILTROS
  // ============================================

  /**
   * Listar proyectos con filtros y paginación
   */
  async findMany(filters: ProyectoFilters = {}): Promise<PaginatedResult<Proyecto>> {
    const {
      metodoGestion,
      estado,
      prioridad,
      search,
      fechaDesde,
      fechaHasta,
      page = 1,
      limit = 10,
    } = filters;

    const where: any = {};

    if (metodoGestion) where.metodoGestion = metodoGestion;
    if (estado) where.estado = estado;
    if (prioridad) where.prioridad = prioridad;

    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: "insensitive" } },
        { descripcion: { contains: search, mode: "insensitive" } },
        { codigo: { contains: search, mode: "insensitive" } },
        { clienteNombre: { contains: search, mode: "insensitive" } },
      ];
    }

    if (fechaDesde || fechaHasta) {
      where.fechaInicio = {};
      if (fechaDesde) where.fechaInicio.gte = fechaDesde;
      if (fechaHasta) where.fechaInicio.lte = fechaHasta;
    }

    const skip = (page - 1) * limit;

    const [proyectos, total] = await Promise.all([
      this.prisma.proyecto.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.proyecto.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: proyectos,
      total,
      page,
      pageSize: limit,
      totalPages,
      hasMore: page < totalPages,
    };
  }

  /**
   * Listar proyectos por método de gestión
   */
  async findByMetodo(metodo: MetodoGestionProyecto): Promise<Proyecto[]> {
    return this.prisma.proyecto.findMany({
      where: { metodoGestion: metodo },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Listar proyectos activos
   */
  async findActivos(): Promise<Proyecto[]> {
    return this.prisma.proyecto.findMany({
      where: {
        estado: {
          in: ["PLANIFICACION", "EN_PROGRESO"],
        },
      },
      orderBy: { fechaInicio: "asc" },
    });
  }

  // ============================================
  // ESTADÍSTICAS
  // ============================================

  /**
   * Obtener estadísticas de proyectos
   */
  async getStats(): Promise<{
    total: number;
    porEstado: Record<string, number>;
    porMetodo: Record<string, number>;
    promedioAvance: number;
    atrasados: number;
  }> {
    const [total, porEstado, porMetodo, promedioAvance, atrasados] = await Promise.all([
      this.prisma.proyecto.count(),
      this.prisma.proyecto.groupBy({
        by: ["estado"],
        _count: { estado: true },
      }),
      this.prisma.proyecto.groupBy({
        by: ["metodoGestion"],
        _count: { metodoGestion: true },
      }),
      this.prisma.proyecto.aggregate({
        _avg: { porcentajeAvance: true },
      }),
      this.prisma.proyecto.count({
        where: {
          fechaFinEstimada: { lt: new Date() },
          estado: { notIn: ["COMPLETADO", "CANCELADO"] },
        },
      }),
    ]);

    return {
      total,
      porEstado: porEstado.reduce(
        (acc: any, item: any) => {
          acc[item.estado] = item._count.estado;
          return acc;
        },
        {} as Record<string, number>
      ),
      porMetodo: porMetodo.reduce(
        (acc: any, item: any) => {
          acc[item.metodoGestion] = item._count.metodoGestion;
          return acc;
        },
        {} as Record<string, number>
      ),
      promedioAvance: promedioAvance._avg.porcentajeAvance || 0,
      atrasados,
    };
  }

  // ============================================
  // UTILIDADES
  // ============================================

  /**
   * Generar código único para proyecto
   */
  private async generarCodigoProyecto(): Promise<string> {
    const ultimoProyecto = await this.prisma.proyecto.findFirst({
      where: {
        codigo: { startsWith: "PRY-" },
      },
      orderBy: { codigo: "desc" },
    });

    let siguienteNumero = 1;

    if (ultimoProyecto?.codigo) {
      const match = ultimoProyecto.codigo.match(/PRY-(\d+)/);
      if (match) {
        siguienteNumero = parseInt(match[1], 10) + 1;
      }
    }

    return `PRY-${siguienteNumero.toString().padStart(6, "0")}`;
  }

  /**
   * Actualizar progreso del proyecto
   */
  async actualizarProgreso(id: string, porcentaje: number): Promise<Proyecto> {
    return this.prisma.proyecto.update({
      where: { id },
      data: {
        porcentajeAvance: Math.min(100, Math.max(0, porcentaje)),
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Cambiar estado del proyecto
   */
  async cambiarEstado(id: string, estado: EstadoProyecto): Promise<Proyecto> {
    const data: any = {
      estado,
      updatedAt: new Date(),
    };

    // Si el proyecto se completa, registrar fecha real
    if (estado === "COMPLETADO") {
      data.fechaFinReal = new Date();
      data.porcentajeAvance = 100;
    }

    return this.prisma.proyecto.update({
      where: { id },
      data,
    });
  }

  /**
   * Verificar si el proyecto existe
   */
  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.proyecto.count({
      where: { id },
    });
    return count > 0;
  }
}
