/**
 * Repository para acceso a datos de Proyectos
 *
 * Centraliza todas las operaciones CRUD sobre la tabla projects
 * en la base de datos.
 */

import { prisma } from "@/lib/prisma";
import type {
  Project,
  ProjectStatus,
  ProjectMilestone,
  MilestoneStatus,
  Meeting,
  MeetingStatus,
  Document,
} from "@prisma/client";
import { BaseRepository, type PaginatedResult } from "./base.repository";

// Tipos para DTOs
export interface CreateProjectDTO {
  userId: string;
  quotationId?: string;
  orderId?: string;
  name: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface UpdateProjectDTO {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  startDate?: Date;
  endDate?: Date;
}

export interface CreateMilestoneDTO {
  projectId: string;
  name: string;
  description?: string;
  dueDate?: Date;
}

export interface UpdateMilestoneDTO {
  name?: string;
  description?: string;
  status?: MilestoneStatus;
  dueDate?: Date;
  completedAt?: Date;
}

export interface CreateMeetingDTO {
  projectId: string;
  title: string;
  description?: string;
  scheduledAt: Date;
  duration: number;
  meetingUrl?: string;
}

export interface ProjectFilters {
  userId?: string;
  status?: ProjectStatus;
  quotationId?: string;
  orderId?: string;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
}

// Tipo para usuario resumido
interface UserSummary {
  id: string;
  name: string | null;
  customId: string;
  email: string;
}

interface UserBasicSummary {
  name: string | null;
  customId: string;
}

// Tipos con relaciones
export interface ProjectWithRelations extends Project {
  user: UserSummary;
  quotation?: {
    id: string;
    user: UserBasicSummary;
  } | null;
  order?: {
    id: string;
    user: UserBasicSummary;
  } | null;
}

export interface ProjectWithDetails extends ProjectWithRelations {
  milestones: ProjectMilestone[];
  meetings: Meeting[];
  documents: Document[];
}

export class ProjectRepository extends BaseRepository<Project, CreateProjectDTO, UpdateProjectDTO> {
  protected modelName = "project";

  constructor() {
    super(prisma as any);
  }

  // Selects comunes para incluir en las queries
  private userSelect = {
    id: true,
    name: true,
    customId: true,
    email: true,
  };

  private basicUserSelect = {
    name: true,
    customId: true,
  };

  private relationIncludes = {
    user: {
      select: {
        id: true,
        name: true,
        customId: true,
        email: true,
      },
    },
    quotation: {
      include: {
        user: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    },
    order: {
      include: {
        user: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    },
  };

  /**
   * Crea un proyecto con relaciones
   */
  async createWithRelations(data: CreateProjectDTO): Promise<ProjectWithRelations> {
    return prisma.project.create({
      data: {
        userId: data.userId,
        quotationId: data.quotationId,
        orderId: data.orderId,
        name: data.name,
        description: data.description,
        status: "PLANNING",
        startDate: data.startDate,
        endDate: data.endDate,
      },
      include: this.relationIncludes,
    }) as unknown as ProjectWithRelations;
  }

  /**
   * Busca un proyecto por ID con detalles completos
   */
  async findByIdWithDetails(id: string): Promise<ProjectWithDetails | null> {
    return prisma.project.findUnique({
      where: { id },
      include: {
        ...this.relationIncludes,
        milestones: {
          orderBy: { dueDate: "asc" },
        },
        meetings: {
          orderBy: { scheduledAt: "asc" },
        },
        documents: {
          orderBy: { createdAt: "desc" },
        },
      },
    }) as unknown as ProjectWithDetails | null;
  }

  /**
   * Busca proyectos con filtros y paginación
   */
  async findWithFilters(filters: ProjectFilters): Promise<PaginatedResult<ProjectWithRelations>> {
    const {
      userId,
      status,
      quotationId,
      orderId,
      search,
      dateFrom,
      dateTo,
      page = 1,
      limit = 10,
    } = filters;

    const where: any = {};

    if (userId) where.userId = userId;
    if (status) where.status = status;
    if (quotationId) where.quotationId = quotationId;
    if (orderId) where.orderId = orderId;

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = dateFrom;
      if (dateTo) where.createdAt.lte = dateTo;
    }

    const skip = (page - 1) * limit;

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: this.relationIncludes,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.project.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: projects as unknown as ProjectWithRelations[],
      total,
      page,
      pageSize: limit,
      totalPages,
      hasMore: page < totalPages,
    };
  }

  /**
   * Actualiza un proyecto con relaciones
   */
  async updateWithRelations(id: string, data: UpdateProjectDTO): Promise<ProjectWithRelations> {
    return prisma.project.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: this.relationIncludes,
    }) as unknown as ProjectWithRelations;
  }

  /**
   * Busca proyectos por usuario
   */
  async findByUserId(userId: string): Promise<ProjectWithRelations[]> {
    return prisma.project.findMany({
      where: { userId },
      include: {
        ...this.relationIncludes,
        milestones: {
          orderBy: { dueDate: "asc" },
        },
        meetings: {
          orderBy: { scheduledAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }) as unknown as ProjectWithRelations[];
  }

  /**
   * Busca proyectos por estado
   */
  async findByStatus(status: ProjectStatus): Promise<ProjectWithRelations[]> {
    return prisma.project.findMany({
      where: { status },
      include: this.relationIncludes,
      orderBy: { createdAt: "desc" },
    }) as unknown as ProjectWithRelations[];
  }

  /**
   * Busca proyectos (búsqueda por texto)
   */
  async search(query: string, limit: number = 10): Promise<ProjectWithRelations[]> {
    return prisma.project.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
      },
      include: {
        user: {
          select: this.userSelect,
        },
      },
      take: limit,
      orderBy: { createdAt: "desc" },
    }) as unknown as ProjectWithRelations[];
  }

  // ============================================
  // MÉTODOS PARA MILESTONES
  // ============================================

  /**
   * Crea un milestone
   */
  async createMilestone(data: CreateMilestoneDTO): Promise<ProjectMilestone> {
    return prisma.projectMilestone.create({
      data: {
        projectId: data.projectId,
        name: data.name,
        description: data.description,
        status: "PENDING",
        dueDate: data.dueDate,
      },
    });
  }

  /**
   * Actualiza un milestone
   */
  async updateMilestone(id: string, data: UpdateMilestoneDTO): Promise<ProjectMilestone> {
    return prisma.projectMilestone.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Completa un milestone
   */
  async completeMilestone(id: string): Promise<ProjectMilestone> {
    return prisma.projectMilestone.update({
      where: { id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });
  }

  /**
   * Busca milestone por ID
   */
  async findMilestoneById(id: string): Promise<ProjectMilestone | null> {
    return prisma.projectMilestone.findUnique({
      where: { id },
    });
  }

  /**
   * Busca milestones por proyecto
   */
  async findMilestonesByProject(projectId: string): Promise<ProjectMilestone[]> {
    return prisma.projectMilestone.findMany({
      where: { projectId },
      orderBy: { dueDate: "asc" },
    });
  }

  // ============================================
  // MÉTODOS PARA MEETINGS
  // ============================================

  /**
   * Crea una reunión
   */
  async createMeeting(data: CreateMeetingDTO): Promise<Meeting> {
    return prisma.meeting.create({
      data: {
        projectId: data.projectId,
        title: data.title,
        description: data.description,
        scheduledAt: data.scheduledAt,
        duration: data.duration,
        status: "SCHEDULED",
        meetingUrl: data.meetingUrl,
      },
    });
  }

  /**
   * Actualiza una reunión
   */
  async updateMeeting(id: string, data: Partial<CreateMeetingDTO>): Promise<Meeting> {
    return prisma.meeting.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Busca reunión por ID
   */
  async findMeetingById(id: string): Promise<Meeting | null> {
    return prisma.meeting.findUnique({
      where: { id },
    });
  }

  /**
   * Busca reuniones por proyecto
   */
  async findMeetingsByProject(projectId: string): Promise<Meeting[]> {
    return prisma.meeting.findMany({
      where: { projectId },
      orderBy: { scheduledAt: "asc" },
    });
  }

  // ============================================
  // MÉTODOS PARA DOCUMENTOS
  // ============================================

  /**
   * Sube un documento
   */
  async uploadDocument(
    projectId: string,
    fileData: {
      name: string;
      type: string;
      url: string;
      size?: number;
      documentCategory: string;
    }
  ): Promise<Document> {
    return prisma.document.create({
      data: {
        projectId,
        name: fileData.name,
        type: fileData.type as any,
        url: fileData.url,
        size: fileData.size,
        documentCategory: fileData.documentCategory as any,
        status: "PENDING",
      },
    });
  }

  /**
   * Verifica un documento
   */
  async verifyDocument(
    documentId: string,
    verifiedBy: string,
    isVerified: boolean,
    rejectionReason?: string
  ): Promise<Document> {
    return prisma.document.update({
      where: { id: documentId },
      data: {
        status: isVerified ? "VERIFIED" : "REJECTED",
        verifiedBy,
        verifiedAt: new Date(),
        rejectionReason: isVerified ? null : rejectionReason,
      },
      include: {
        verifier: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    });
  }

  /**
   * Busca documento por ID
   */
  async findDocumentById(documentId: string): Promise<Document | null> {
    return prisma.document.findUnique({
      where: { id: documentId },
    });
  }

  // ============================================
  // ESTADÍSTICAS
  // ============================================

  /**
   * Obtiene estadísticas de proyectos
   */
  async getStats(): Promise<{
    total: number;
    active: number;
    completed: number;
    byStatus: Record<string, number>;
    byMonth: Array<{ month: Date; count: number }>;
  }> {
    const [total, projectsByStatus, projectsByMonth, active, completed] = await Promise.all([
      prisma.project.count(),
      prisma.project.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
      prisma.project.groupBy({
        by: ["createdAt"],
        _count: { createdAt: true },
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth() - 11, 1),
          },
        },
      }),
      prisma.project.count({
        where: {
          status: {
            in: ["PLANNING", "IN_PROGRESS"],
          },
        },
      }),
      prisma.project.count({
        where: {
          status: "COMPLETED",
        },
      }),
    ]);

    return {
      total,
      active,
      completed,
      byStatus: projectsByStatus.reduce(
        (acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        },
        {} as Record<string, number>
      ),
      byMonth: projectsByMonth.map((item) => ({
        month: item.createdAt,
        count: item._count.createdAt,
      })),
    };
  }
}

// Instancia singleton
export const projectRepository = new ProjectRepository();

