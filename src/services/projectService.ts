import {
  ProjectStatus,
  MilestoneStatus,
  MeetingStatus,
  DocumentFileType,
  DocumentCategory,
  Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface CreateProjectData {
  userId: string;
  quotationId?: string;
  orderId?: string;
  name: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  startDate?: Date;
  endDate?: Date;
}

export interface CreateMilestoneData {
  projectId: string;
  name: string;
  description?: string;
  dueDate?: Date;
}

export interface UpdateMilestoneData {
  name?: string;
  description?: string;
  status?: MilestoneStatus;
  dueDate?: Date;
  completedAt?: Date;
}

export interface CreateMeetingData {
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

export interface ProjectListResponse {
  projects: Array<Record<string, unknown>>;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class ProjectService {
  // Crear proyecto
  async createProject(
    data: CreateProjectData,
    createdBy: string
  ): Promise<
    Prisma.ProjectGetPayload<{
      include: {
        user: { select: { id: true; name: true; customId: true; email: true } };
        quotation: { include: { user: { select: { name: true; customId: true } } } };
        order: { include: { user: { select: { name: true; customId: true } } } };
      };
    }>
  > {
    // Verificar permisos (solo ADMxx pueden crear proyectos)
    const user = await prisma.user.findUnique({
      where: { id: createdBy },
    });

    if (!user || !["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role)) {
      throw new Error("Solo administradores pueden crear proyectos");
    }

    const project = await prisma.project.create({
      data: {
        userId: data.userId,
        quotationId: data.quotationId,
        orderId: data.orderId,
        name: data.name,
        description: data.description,
        status: ProjectStatus.PLANNING,
        startDate: data.startDate,
        endDate: data.endDate,
      },
      include: {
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
      },
    });

    return project;
  }

  // Obtener proyecto por ID
  async getProjectById(id: string): Promise<Prisma.ProjectGetPayload<{
    include: {
      user: { select: { id: true; name: true; customId: true; email: true } };
      quotation: { include: { user: { select: { name: true; customId: true } } } };
      order: { include: { user: { select: { name: true; customId: true } } } };
      milestones: true;
      meetings: true;
      documents: true;
    };
  }> | null> {
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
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
    });

    return project;
  }

  // Listar proyectos con filtros
  async getProjects(filters: ProjectFilters = {}): Promise<ProjectListResponse> {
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

    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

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
      where.createdAt = {} as Record<string, unknown>;
      if (dateFrom) (where.createdAt as Record<string, unknown>).gte = dateFrom;
      if (dateTo) (where.createdAt as Record<string, unknown>).lte = dateTo;
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: {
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
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.project.count({ where }),
    ]);

    return {
      projects,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Actualizar proyecto
  async updateProject(id: string, data: UpdateProjectData, updatedBy: string): Promise<any> {
    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new Error("Proyecto no encontrado");
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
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
      },
    });

    return updatedProject;
  }

  // Eliminar proyecto
  async deleteProject(id: string, deletedBy: string): Promise<void> {
    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new Error("Proyecto no encontrado");
    }

    // Verificar permisos
    const user = await prisma.user.findUnique({
      where: { id: deletedBy },
    });

    if (!user || !["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role)) {
      throw new Error("Solo administradores pueden eliminar proyectos");
    }

    await prisma.project.delete({
      where: { id },
    });
  }

  // Crear hito de proyecto
  async createMilestone(data: CreateMilestoneData): Promise<any> {
    const milestone = await prisma.projectMilestone.create({
      data: {
        projectId: data.projectId,
        name: data.name,
        description: data.description,
        status: MilestoneStatus.PENDING,
        dueDate: data.dueDate,
      },
    });

    return milestone;
  }

  // Actualizar hito
  async updateMilestone(id: string, data: UpdateMilestoneData): Promise<any> {
    const milestone = await prisma.projectMilestone.findUnique({
      where: { id },
    });

    if (!milestone) {
      throw new Error("Hito no encontrado");
    }

    const updatedMilestone = await prisma.projectMilestone.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });

    return updatedMilestone;
  }

  // Completar hito
  async completeMilestone(id: string): Promise<any> {
    const milestone = await prisma.projectMilestone.findUnique({
      where: { id },
    });

    if (!milestone) {
      throw new Error("Hito no encontrado");
    }

    const updatedMilestone = await prisma.projectMilestone.update({
      where: { id },
      data: {
        status: MilestoneStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    return updatedMilestone;
  }

  // Agendar reunión
  async scheduleMeeting(data: CreateMeetingData): Promise<any> {
    const meeting = await prisma.meeting.create({
      data: {
        projectId: data.projectId,
        title: data.title,
        description: data.description,
        scheduledAt: data.scheduledAt,
        duration: data.duration,
        status: MeetingStatus.SCHEDULED,
        meetingUrl: data.meetingUrl,
      },
    });

    return meeting;
  }

  // Actualizar reunión
  async updateMeeting(id: string, data: Partial<CreateMeetingData>): Promise<any> {
    const meeting = await prisma.meeting.findUnique({
      where: { id },
    });

    if (!meeting) {
      throw new Error("Reunión no encontrada");
    }

    const updatedMeeting = await prisma.meeting.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });

    return updatedMeeting;
  }

  // Subir documento
  async uploadDocument(
    projectId: string,
    fileData: {
      name: string;
      type: DocumentFileType;
      url: string;
      size?: number;
      documentCategory: DocumentCategory;
    }
  ): Promise<Prisma.DocumentGetPayload<Record<string, never>>> {
    const document = await prisma.document.create({
      data: {
        projectId,
        name: fileData.name,
        type: fileData.type,
        url: fileData.url,
        size: fileData.size,
        documentCategory: fileData.documentCategory,
        status: "PENDING",
      },
    });

    return document;
  }

  // Verificar documento
  async verifyDocument(
    documentId: string,
    verifiedBy: string,
    isVerified: boolean,
    rejectionReason?: string
  ): Promise<any> {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new Error("Documento no encontrado");
    }

    const updatedDocument = await prisma.document.update({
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

    return updatedDocument;
  }

  // Obtener estadísticas de proyectos
  async getProjectStats() {
    const [totalProjects, projectsByStatus, projectsByMonth, activeProjects, completedProjects] =
      await Promise.all([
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
              in: [ProjectStatus.PLANNING, ProjectStatus.IN_PROGRESS],
            },
          },
        }),
        prisma.project.count({
          where: {
            status: ProjectStatus.COMPLETED,
          },
        }),
      ]);

    return {
      totalProjects,
      activeProjects,
      completedProjects,
      projectsByStatus: projectsByStatus.reduce(
        (acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        },
        {} as Record<string, number>
      ),
      projectsByMonth,
    };
  }

  // Obtener proyectos por usuario
  async getUserProjects(userId: string): Promise<any[]> {
    const projects = await prisma.project.findMany({
      where: { userId },
      include: {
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
        milestones: {
          orderBy: { dueDate: "asc" },
        },
        meetings: {
          orderBy: { scheduledAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return projects;
  }

  // Buscar proyectos
  async searchProjects(
    query: string,
    limit: number = 10
  ): Promise<
    Array<
      Prisma.ProjectGetPayload<{
        include: {
          user: { select: { id: true; name: true; customId: true; email: true } };
        };
      }>
    >
  > {
    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true,
          },
        },
      },
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    return projects;
  }
}

export const projectService = new ProjectService();
