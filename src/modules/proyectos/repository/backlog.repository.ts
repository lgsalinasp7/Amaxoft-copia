/**
 * Repository para Product Backlog y Sprint Backlog
 */

import type {
  ProductBacklogItem,
  SprintBacklogItem,
  CreateProductBacklogItemDTO,
  UpdateProductBacklogItemDTO,
  CreateSprintBacklogItemDTO,
  UpdateSprintBacklogItemDTO,
  ProductBacklogFilters,
  SprintBacklogFilters,
  ProductBacklogItemConSprint,
  SprintBacklogItemConDetalles,
  BacklogMetricas,
  ReorderBacklogDTO,
} from "../types";
import type { PaginatedResult } from "../types/proyecto.types";

type TenantPrismaClient = any;

export class BacklogRepository {
  private prisma: TenantPrismaClient;

  constructor(prismaClient: TenantPrismaClient) {
    this.prisma = prismaClient;
  }

  // ============================================
  // PRODUCT BACKLOG - CRUD
  // ============================================

  /**
   * Crear item en Product Backlog
   */
  async createItem(data: CreateProductBacklogItemDTO): Promise<ProductBacklogItem> {
    // Obtener el siguiente orden
    const ultimoItem = await this.prisma.productBacklogItem.findFirst({
      where: { proyectoId: data.proyectoId },
      orderBy: { orden: "desc" },
    });

    const orden = (ultimoItem?.orden ?? -1) + 1;

    return this.prisma.productBacklogItem.create({
      data: {
        ...data,
        orden,
        tipo: data.tipo || "USER_STORY",
        prioridad: data.prioridad || "MEDIA",
        estado: "NUEVO",
        etiquetas: data.etiquetas || [],
      },
    });
  }

  /**
   * Obtener item por ID
   */
  async findItemById(id: string): Promise<ProductBacklogItem | null> {
    return this.prisma.productBacklogItem.findUnique({
      where: { id },
    });
  }

  /**
   * Obtener item con información de sprint
   */
  async findItemWithSprint(id: string): Promise<ProductBacklogItemConSprint | null> {
    const item = await this.prisma.productBacklogItem.findUnique({
      where: { id },
      include: {
        sprintItems: {
          include: {
            sprint: {
              select: {
                id: true,
                numero: true,
                nombre: true,
                estado: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!item) return null;

    const sprintActivo = item.sprintItems.find(
      (si: any) => si.sprint.estado === "EN_PROGRESO" || si.sprint.estado === "PLANIFICADO"
    );

    return {
      ...item,
      sprintItems: item.sprintItems,
      sprintActual: sprintActivo?.sprint || null,
    };
  }

  /**
   * Actualizar item
   */
  async updateItem(id: string, data: UpdateProductBacklogItemDTO): Promise<ProductBacklogItem> {
    return this.prisma.productBacklogItem.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Eliminar item
   */
  async deleteItem(id: string): Promise<void> {
    await this.prisma.productBacklogItem.delete({
      where: { id },
    });
  }

  /**
   * Listar items del backlog con filtros
   */
  async findItems(filters: ProductBacklogFilters): Promise<PaginatedResult<ProductBacklogItem>> {
    const { proyectoId, tipo, prioridad, estado, etiqueta, search, page = 1, limit = 50 } = filters;

    const where: any = { proyectoId };

    if (tipo) where.tipo = tipo;
    if (prioridad) where.prioridad = prioridad;
    if (estado) where.estado = estado;
    if (etiqueta) where.etiquetas = { has: etiqueta };
    if (search) {
      where.OR = [
        { titulo: { contains: search, mode: "insensitive" } },
        { descripcion: { contains: search, mode: "insensitive" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.productBacklogItem.findMany({
        where,
        skip,
        take: limit,
        orderBy: { orden: "asc" },
      }),
      this.prisma.productBacklogItem.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: items,
      total,
      page,
      pageSize: limit,
      totalPages,
      hasMore: page < totalPages,
    };
  }

  /**
   * Reordenar items del backlog
   */
  async reorderItems(data: ReorderBacklogDTO): Promise<void> {
    const updates = data.items.map((item) =>
      this.prisma.productBacklogItem.update({
        where: { id: item.id },
        data: { orden: item.orden },
      })
    );

    await this.prisma.$transaction(updates);
  }

  // ============================================
  // SPRINT BACKLOG - CRUD
  // ============================================

  /**
   * Agregar item al sprint
   */
  async addItemToSprint(data: CreateSprintBacklogItemDTO): Promise<SprintBacklogItem> {
    // Actualizar estado del product backlog item
    await this.prisma.productBacklogItem.update({
      where: { id: data.productBacklogItemId },
      data: { estado: "EN_SPRINT" },
    });

    return this.prisma.sprintBacklogItem.create({
      data: {
        ...data,
        estado: "TODO",
      },
    });
  }

  /**
   * Obtener item del sprint por ID
   */
  async findSprintItemById(id: string): Promise<SprintBacklogItem | null> {
    return this.prisma.sprintBacklogItem.findUnique({
      where: { id },
    });
  }

  /**
   * Obtener item del sprint con detalles
   */
  async findSprintItemWithDetalles(id: string): Promise<SprintBacklogItemConDetalles | null> {
    const item = await this.prisma.sprintBacklogItem.findUnique({
      where: { id },
      include: {
        productBacklogItem: true,
      },
    });

    if (!item) return null;

    // Obtener datos del usuario asignado si existe
    let asignadoA = null;
    if (item.asignadoAId) {
      asignadoA = await this.prisma.usuarioTenant.findUnique({
        where: { id: item.asignadoAId },
        select: {
          id: true,
          nombre: true,
          email: true,
        },
      });
    }

    return {
      ...item,
      asignadoA,
    };
  }

  /**
   * Actualizar item del sprint
   */
  async updateSprintItem(id: string, data: UpdateSprintBacklogItemDTO): Promise<SprintBacklogItem> {
    const sprintItem = await this.prisma.sprintBacklogItem.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });

    // Si se marca como DONE, actualizar el product backlog item
    if (data.estado === "DONE") {
      await this.prisma.productBacklogItem.update({
        where: { id: sprintItem.productBacklogItemId },
        data: { estado: "COMPLETADO" },
      });
    }

    return sprintItem;
  }

  /**
   * Remover item del sprint
   */
  async removeItemFromSprint(id: string): Promise<void> {
    const sprintItem = await this.prisma.sprintBacklogItem.findUnique({
      where: { id },
    });

    if (sprintItem) {
      // Restaurar estado del product backlog item
      await this.prisma.productBacklogItem.update({
        where: { id: sprintItem.productBacklogItemId },
        data: { estado: "LISTO" },
      });

      await this.prisma.sprintBacklogItem.delete({
        where: { id },
      });
    }
  }

  /**
   * Listar items del sprint
   */
  async findSprintItems(filters: SprintBacklogFilters): Promise<SprintBacklogItemConDetalles[]> {
    const { sprintId, estado, asignadoAId } = filters;

    const where: any = { sprintId };
    if (estado) where.estado = estado;
    if (asignadoAId) where.asignadoAId = asignadoAId;

    const items = await this.prisma.sprintBacklogItem.findMany({
      where,
      include: {
        productBacklogItem: true,
      },
      orderBy: { createdAt: "asc" },
    });

    // Obtener usuarios asignados
    const usuarioIds = items.filter((i: any) => i.asignadoAId).map((i: any) => i.asignadoAId);
    const usuarios = await this.prisma.usuarioTenant.findMany({
      where: { id: { in: usuarioIds } },
      select: {
        id: true,
        nombre: true,
        email: true,
      },
    });

    const usuarioMap = new Map(usuarios.map((u: any) => [u.id, u]));

    return items.map((item: any) => ({
      ...item,
      asignadoA: item.asignadoAId ? usuarioMap.get(item.asignadoAId) || null : null,
    }));
  }

  // ============================================
  // MÉTRICAS
  // ============================================

  /**
   * Obtener métricas del backlog
   */
  async getBacklogMetricas(proyectoId: string): Promise<BacklogMetricas> {
    const items = await this.prisma.productBacklogItem.findMany({
      where: { proyectoId },
      select: {
        estado: true,
        tipo: true,
        prioridad: true,
        storyPoints: true,
      },
    });

    const metricas: BacklogMetricas = {
      totalItems: items.length,
      itemsPorEstado: {
        NUEVO: 0,
        REFINADO: 0,
        LISTO: 0,
        EN_SPRINT: 0,
        COMPLETADO: 0,
        CANCELADO: 0,
      },
      itemsPorTipo: {
        USER_STORY: 0,
        BUG: 0,
        TECHNICAL_DEBT: 0,
        SPIKE: 0,
        TASK: 0,
        EPIC: 0,
      },
      itemsPorPrioridad: {
        MUST_HAVE: 0,
        SHOULD_HAVE: 0,
        COULD_HAVE: 0,
        WONT_HAVE: 0,
        ALTA: 0,
        MEDIA: 0,
        BAJA: 0,
      },
      totalStoryPoints: 0,
      storyPointsCompletados: 0,
      storyPointsEnSprint: 0,
      storyPointsPendientes: 0,
    };

    items.forEach((item: any) => {
      metricas.itemsPorEstado[item.estado as keyof typeof metricas.itemsPorEstado]++;
      metricas.itemsPorTipo[item.tipo as keyof typeof metricas.itemsPorTipo]++;
      metricas.itemsPorPrioridad[item.prioridad as keyof typeof metricas.itemsPorPrioridad]++;

      const sp = item.storyPoints || 0;
      metricas.totalStoryPoints += sp;

      if (item.estado === "COMPLETADO") {
        metricas.storyPointsCompletados += sp;
      } else if (item.estado === "EN_SPRINT") {
        metricas.storyPointsEnSprint += sp;
      } else if (item.estado !== "CANCELADO") {
        metricas.storyPointsPendientes += sp;
      }
    });

    return metricas;
  }

  /**
   * Obtener items listos para sprint (refinados o listos)
   */
  async findItemsListosParaSprint(proyectoId: string): Promise<ProductBacklogItem[]> {
    return this.prisma.productBacklogItem.findMany({
      where: {
        proyectoId,
        estado: { in: ["REFINADO", "LISTO"] },
      },
      orderBy: [{ prioridad: "asc" }, { orden: "asc" }],
    });
  }
}
