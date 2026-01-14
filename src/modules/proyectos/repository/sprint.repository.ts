/**
 * Repository para Sprints (Modo Scrum)
 */

import type {
  Sprint,
  CreateSprintDTO,
  UpdateSprintDTO,
  SprintFilters,
  SprintConRelaciones,
  EstadoSprint,
  BurndownDataPoint,
} from "../types";
import type { PaginatedResult } from "../types/proyecto.types";

type TenantPrismaClient = any;

export class SprintRepository {
  private prisma: TenantPrismaClient;

  constructor(prismaClient: TenantPrismaClient) {
    this.prisma = prismaClient;
  }

  // ============================================
  // CRUD BÁSICO
  // ============================================

  /**
   * Crear un nuevo sprint
   */
  async create(data: CreateSprintDTO): Promise<Sprint> {
    return this.prisma.sprint.create({
      data: {
        ...data,
        estado: "PLANIFICADO",
      },
    });
  }

  /**
   * Obtener sprint por ID
   */
  async findById(id: string): Promise<Sprint | null> {
    return this.prisma.sprint.findUnique({
      where: { id },
    });
  }

  /**
   * Obtener sprint con relaciones
   */
  async findByIdWithRelations(id: string): Promise<SprintConRelaciones | null> {
    const sprint = await this.prisma.sprint.findUnique({
      where: { id },
      include: {
        backlogItems: {
          include: {
            productBacklogItem: true,
          },
        },
        eventos: {
          orderBy: { fechaProgramada: "asc" },
        },
      },
    });

    if (!sprint) return null;

    // Calcular métricas
    const metricas = this.calcularMetricas(sprint);

    return {
      ...sprint,
      backlogItems: sprint.backlogItems.map((item: any) => ({
        id: item.id,
        titulo: item.productBacklogItem.titulo,
        estado: item.estado,
        storyPoints: item.productBacklogItem.storyPoints,
        asignadoA: item.asignadoAId,
      })),
      eventos: sprint.eventos.map((e: any) => ({
        id: e.id,
        tipo: e.tipo,
        titulo: e.titulo,
        fechaProgramada: e.fechaProgramada,
        estado: e.estado,
      })),
      metricas,
    };
  }

  /**
   * Actualizar sprint
   */
  async update(id: string, data: UpdateSprintDTO): Promise<Sprint> {
    return this.prisma.sprint.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Eliminar sprint
   */
  async delete(id: string): Promise<void> {
    await this.prisma.sprint.delete({
      where: { id },
    });
  }

  // ============================================
  // LISTADOS
  // ============================================

  /**
   * Listar sprints de un proyecto
   */
  async findByProyecto(filters: SprintFilters): Promise<PaginatedResult<Sprint>> {
    const { proyectoId, estado, page = 1, limit = 10 } = filters;

    const where: any = { proyectoId };
    if (estado) where.estado = estado;

    const skip = (page - 1) * limit;

    const [sprints, total] = await Promise.all([
      this.prisma.sprint.findMany({
        where,
        skip,
        take: limit,
        orderBy: { numero: "asc" },
      }),
      this.prisma.sprint.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: sprints,
      total,
      page,
      pageSize: limit,
      totalPages,
      hasMore: page < totalPages,
    };
  }

  /**
   * Obtener sprint activo de un proyecto
   */
  async findSprintActivo(proyectoId: string): Promise<Sprint | null> {
    return this.prisma.sprint.findFirst({
      where: {
        proyectoId,
        estado: "EN_PROGRESO",
      },
    });
  }

  /**
   * Obtener siguiente número de sprint
   */
  async getSiguienteNumero(proyectoId: string): Promise<number> {
    const ultimoSprint = await this.prisma.sprint.findFirst({
      where: { proyectoId },
      orderBy: { numero: "desc" },
    });

    return (ultimoSprint?.numero ?? -1) + 1;
  }

  // ============================================
  // CAMBIOS DE ESTADO
  // ============================================

  /**
   * Iniciar sprint
   */
  async iniciar(id: string): Promise<Sprint> {
    return this.prisma.sprint.update({
      where: { id },
      data: {
        estado: "EN_PROGRESO",
        fechaInicio: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Completar sprint
   */
  async completar(id: string, velocidadReal: number): Promise<Sprint> {
    return this.prisma.sprint.update({
      where: { id },
      data: {
        estado: "COMPLETADO",
        velocidadReal,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Cancelar sprint
   */
  async cancelar(id: string): Promise<Sprint> {
    return this.prisma.sprint.update({
      where: { id },
      data: {
        estado: "CANCELADO",
        updatedAt: new Date(),
      },
    });
  }

  // ============================================
  // MÉTRICAS Y BURNDOWN
  // ============================================

  /**
   * Calcular métricas del sprint
   */
  private calcularMetricas(sprint: any): {
    totalItems: number;
    itemsCompletados: number;
    storyPointsPlanificados: number;
    storyPointsCompletados: number;
    horasEstimadas: number;
    horasTrabajadas: number;
    porcentajeCompletado: number;
  } {
    const items = sprint.backlogItems || [];
    const totalItems = items.length;
    const itemsCompletados = items.filter((i: any) => i.estado === "DONE").length;

    let storyPointsPlanificados = 0;
    let storyPointsCompletados = 0;
    let horasEstimadas = 0;
    let horasTrabajadas = 0;

    items.forEach((item: any) => {
      const sp = item.productBacklogItem?.storyPoints || 0;
      storyPointsPlanificados += sp;

      if (item.estado === "DONE") {
        storyPointsCompletados += sp;
      }

      horasEstimadas += Number(item.horasEstimadas || 0);
      horasTrabajadas += Number(item.horasTrabajadas || 0);
    });

    const porcentajeCompletado =
      totalItems > 0 ? Math.round((itemsCompletados / totalItems) * 100) : 0;

    return {
      totalItems,
      itemsCompletados,
      storyPointsPlanificados,
      storyPointsCompletados,
      horasEstimadas,
      horasTrabajadas,
      porcentajeCompletado,
    };
  }

  /**
   * Obtener datos para gráfico Burndown
   */
  async getBurndownData(sprintId: string): Promise<BurndownDataPoint[]> {
    const sprint = await this.prisma.sprint.findUnique({
      where: { id: sprintId },
      include: {
        backlogItems: {
          include: {
            productBacklogItem: true,
          },
        },
      },
    });

    if (!sprint) return [];

    const fechaInicio = new Date(sprint.fechaInicio);
    const fechaFin = new Date(sprint.fechaFin);
    const totalDias = Math.ceil(
      (fechaFin.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Calcular story points totales
    const storyPointsTotal = sprint.backlogItems.reduce((sum: number, item: any) => {
      return sum + (item.productBacklogItem?.storyPoints || 0);
    }, 0);

    // Generar puntos del burndown
    const puntos: BurndownDataPoint[] = [];
    const decrementoPorDia = storyPointsTotal / totalDias;

    for (let dia = 0; dia <= totalDias; dia++) {
      const fecha = new Date(fechaInicio);
      fecha.setDate(fecha.getDate() + dia);

      // Línea ideal
      const storyPointsIdeales = Math.max(0, storyPointsTotal - decrementoPorDia * dia);

      // Para puntos restantes reales, necesitaríamos un historial de cambios
      // Por ahora, usamos los datos actuales para el último punto
      let storyPointsRestantes = storyPointsIdeales;

      if (fecha <= new Date()) {
        // Aquí podrías consultar un historial de cambios para obtener valores reales
        // Por simplicidad, usamos los datos actuales
        const itemsCompletados = sprint.backlogItems.filter(
          (item: any) => item.estado === "DONE" && item.fechaFin && new Date(item.fechaFin) <= fecha
        );

        const spCompletados = itemsCompletados.reduce((sum: number, item: any) => {
          return sum + (item.productBacklogItem?.storyPoints || 0);
        }, 0);

        storyPointsRestantes = storyPointsTotal - spCompletados;
      }

      puntos.push({
        fecha,
        storyPointsRestantes,
        storyPointsIdeales,
      });
    }

    return puntos;
  }

  /**
   * Obtener velocidad histórica del proyecto
   */
  async getVelocidadHistorica(
    proyectoId: string
  ): Promise<{ sprintNumero: number; velocidad: number; fecha: Date }[]> {
    const sprints = await this.prisma.sprint.findMany({
      where: {
        proyectoId,
        estado: "COMPLETADO",
        velocidadReal: { not: null },
      },
      orderBy: { numero: "asc" },
      select: {
        numero: true,
        velocidadReal: true,
        fechaFin: true,
      },
    });

    return sprints.map((s: any) => ({
      sprintNumero: s.numero,
      velocidad: s.velocidadReal,
      fecha: s.fechaFin,
    }));
  }
}
