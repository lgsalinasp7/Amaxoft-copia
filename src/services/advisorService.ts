import { PrismaClient, AdvisorType, UserRole, AdvisorQuotationStatus } from "@prisma/client";

const prisma = new PrismaClient();

export interface CreateAdvisorData {
  userId: string;
  advisorType: AdvisorType;
  specialization: string[];
  region?: string;
  territory: string[];
  commissionRate?: number;
  hireDate: Date;
  notes?: string;
}

export interface UpdateAdvisorData {
  specialization?: string[];
  region?: string;
  territory?: string[];
  commissionRate?: number;
  isActive?: boolean;
  performanceScore?: number;
  notes?: string;
}

export interface AdvisorFilters {
  advisorType?: AdvisorType;
  region?: string;
  isActive?: boolean;
  specialization?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface AdvisorListResponse {
  advisors: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class AdvisorService {
  // Generar ID alfanumérico para asesor
  async generateAdvisorCustomId(advisorType: AdvisorType): Promise<string> {
    const role = advisorType === AdvisorType.INTERNAL ? UserRole.ASIN : UserRole.ASEX;

    const sequence = await prisma.userIdSequence.findUnique({
      where: { rolePrefix: role },
    });

    if (!sequence) {
      throw new Error(`Secuencia no encontrada para rol: ${role}`);
    }

    const newNumber = sequence.lastNumber + 1;
    const customId = `${role}-${newNumber.toString().padStart(6, "0")}`;

    await prisma.userIdSequence.update({
      where: { rolePrefix: role },
      data: { lastNumber: newNumber },
    });

    return customId;
  }

  // Crear asesor
  async createAdvisor(data: CreateAdvisorData): Promise<any> {
    // Verificar que el usuario no sea ya un asesor
    const existingAdvisor = await prisma.advisor.findUnique({
      where: { userId: data.userId },
    });

    if (existingAdvisor) {
      throw new Error("El usuario ya es un asesor");
    }

    const customId = await this.generateAdvisorCustomId(data.advisorType);

    const advisor = await prisma.advisor.create({
      data: {
        userId: data.userId,
        customId,
        advisorType: data.advisorType,
        specialization: data.specialization,
        region: data.region,
        territory: data.territory,
        commissionRate: data.commissionRate || 0,
        performanceScore: 0,
        isActive: true,
        hireDate: data.hireDate,
        notes: data.notes,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true,
            profile: true,
          },
        },
      },
    });

    return advisor;
  }

  // Obtener asesor por ID
  async getAdvisorById(id: string): Promise<any | null> {
    const advisor = await prisma.advisor.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true,
            profile: true,
          },
        },
        quotations: {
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
          },
        },
      },
    });

    return advisor;
  }

  // Obtener asesor por customId
  async getAdvisorByCustomId(customId: string): Promise<any | null> {
    const advisor = await prisma.advisor.findUnique({
      where: { customId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true,
            profile: true,
          },
        },
      },
    });

    return advisor;
  }

  // Listar asesores con filtros
  async getAdvisors(filters: AdvisorFilters = {}): Promise<AdvisorListResponse> {
    const { advisorType, region, isActive, specialization, search, page = 1, limit = 10 } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (advisorType) where.advisorType = advisorType;
    if (region) where.region = { contains: region, mode: "insensitive" };
    if (isActive !== undefined) where.isActive = isActive;
    if (specialization) {
      where.specialization = {
        has: specialization,
      };
    }
    if (search) {
      where.OR = [
        { customId: { contains: search, mode: "insensitive" } },
        { region: { contains: search, mode: "insensitive" } },
        { user: { name: { contains: search, mode: "insensitive" } } },
        { user: { email: { contains: search, mode: "insensitive" } } },
      ];
    }

    const [advisors, total] = await Promise.all([
      prisma.advisor.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              customId: true,
              email: true,
              profile: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.advisor.count({ where }),
    ]);

    return {
      advisors,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Actualizar asesor
  async updateAdvisor(id: string, data: UpdateAdvisorData): Promise<any> {
    const advisor = await prisma.advisor.findUnique({
      where: { id },
    });

    if (!advisor) {
      throw new Error("Asesor no encontrado");
    }

    const updatedAdvisor = await prisma.advisor.update({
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
            profile: true,
          },
        },
      },
    });

    return updatedAdvisor;
  }

  // Desactivar asesor
  async deactivateAdvisor(id: string): Promise<any> {
    const advisor = await prisma.advisor.findUnique({
      where: { id },
    });

    if (!advisor) {
      throw new Error("Asesor no encontrado");
    }

    const updatedAdvisor = await prisma.advisor.update({
      where: { id },
      data: {
        isActive: false,
        terminationDate: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true,
            profile: true,
          },
        },
      },
    });

    return updatedAdvisor;
  }

  // Asignar cotización a asesor
  async assignQuotation(advisorId: string, quotationId: string, assignedBy: string): Promise<any> {
    // Verificar que el asesor existe y está activo
    const advisor = await prisma.advisor.findUnique({
      where: { id: advisorId },
    });

    if (!advisor || !advisor.isActive) {
      throw new Error("Asesor no encontrado o inactivo");
    }

    // Verificar que la cotización existe
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
    });

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    // Verificar que no esté ya asignada
    const existingAssignment = await prisma.advisorQuotation.findUnique({
      where: {
        advisorId_quotationId: {
          advisorId,
          quotationId,
        },
      },
    });

    if (existingAssignment) {
      throw new Error("La cotización ya está asignada a este asesor");
    }

    const assignment = await prisma.advisorQuotation.create({
      data: {
        advisorId,
        quotationId,
        assignedBy,
        status: AdvisorQuotationStatus.ASSIGNED,
      },
      include: {
        advisor: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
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
        assigner: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    });

    return assignment;
  }

  // Obtener cotizaciones de un asesor
  async getAdvisorQuotations(advisorId: string): Promise<any[]> {
    const quotations = await prisma.advisorQuotation.findMany({
      where: { advisorId },
      include: {
        quotation: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
                email: true,
              },
            },
            membership: true,
            contractPlan: true,
          },
        },
      },
      orderBy: { assignedAt: "desc" },
    });

    return quotations;
  }

  // Obtener métricas de rendimiento de un asesor
  async getAdvisorPerformance(advisorId: string): Promise<{
    totalQuotations: number;
    assignedQuotations: number;
    inProgressQuotations: number;
    completedQuotations: number;
    conversionRate: number;
    averageQuotationValue: number;
    totalQuotationValue: number;
    performanceScore: number;
  }> {
    const advisor = await prisma.advisor.findUnique({
      where: { id: advisorId },
      include: {
        quotations: {
          include: {
            quotation: true,
          },
        },
      },
    });

    if (!advisor) {
      throw new Error("Asesor no encontrado");
    }

    const quotations = advisor.quotations;
    const totalQuotations = quotations.length;
    const assignedQuotations = quotations.filter(
      (q) => q.status === AdvisorQuotationStatus.ASSIGNED
    ).length;
    const inProgressQuotations = quotations.filter(
      (q) => q.status === AdvisorQuotationStatus.IN_NEGOTIATION
    ).length;
    const completedQuotations = quotations.filter(
      (q) => q.status === AdvisorQuotationStatus.CLOSED
    ).length;

    const totalQuotationValue = quotations.reduce(
      (sum, q) => sum + Number(q.quotation.finalTotal),
      0
    );
    const averageQuotationValue = totalQuotations > 0 ? totalQuotationValue / totalQuotations : 0;

    // Calcular tasa de conversión (cotizaciones completadas / total asignadas)
    const conversionRate =
      assignedQuotations > 0 ? (completedQuotations / assignedQuotations) * 100 : 0;

    return {
      totalQuotations,
      assignedQuotations,
      inProgressQuotations,
      completedQuotations,
      conversionRate,
      averageQuotationValue,
      totalQuotationValue,
      performanceScore: Number(advisor.performanceScore || 0),
    };
  }

  // Obtener asesores por región
  async getAdvisorsByRegion(region: string): Promise<any[]> {
    const advisors = await prisma.advisor.findMany({
      where: {
        region: { contains: region, mode: "insensitive" },
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true,
            profile: true,
          },
        },
      },
      orderBy: { performanceScore: "desc" },
    });

    return advisors;
  }

  // Obtener asesores por especialización
  async getAdvisorsBySpecialization(specialization: string): Promise<any[]> {
    const advisors = await prisma.advisor.findMany({
      where: {
        specialization: {
          has: specialization,
        },
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true,
            profile: true,
          },
        },
      },
      orderBy: { performanceScore: "desc" },
    });

    return advisors;
  }

  // Obtener estadísticas de asesores
  async getAdvisorStats() {
    const [
      totalAdvisors,
      activeAdvisors,
      advisorsByType,
      advisorsByRegion,
      averagePerformanceScore,
    ] = await Promise.all([
      prisma.advisor.count(),
      prisma.advisor.count({ where: { isActive: true } }),
      prisma.advisor.groupBy({
        by: ["advisorType"],
        _count: { advisorType: true },
      }),
      prisma.advisor.groupBy({
        by: ["region"],
        _count: { region: true },
        where: {
          region: { not: null },
        },
      }),
      prisma.advisor.aggregate({
        _avg: { performanceScore: true },
      }),
    ]);

    return {
      totalAdvisors,
      activeAdvisors,
      inactiveAdvisors: totalAdvisors - activeAdvisors,
      advisorsByType: advisorsByType.reduce(
        (acc, item) => {
          acc[item.advisorType] = item._count.advisorType;
          return acc;
        },
        {} as Record<string, number>
      ),
      advisorsByRegion: advisorsByRegion.reduce(
        (acc, item) => {
          acc[item.region || "Sin región"] = item._count.region;
          return acc;
        },
        {} as Record<string, number>
      ),
      averagePerformanceScore: Number(averagePerformanceScore._avg.performanceScore || 0),
    };
  }

  // Buscar asesores
  async searchAdvisors(query: string, limit: number = 10): Promise<any[]> {
    const advisors = await prisma.advisor.findMany({
      where: {
        isActive: true,
        OR: [
          { customId: { contains: query, mode: "insensitive" } },
          { region: { contains: query, mode: "insensitive" } },
          { user: { name: { contains: query, mode: "insensitive" } } },
          { user: { email: { contains: query, mode: "insensitive" } } },
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true,
            profile: true,
          },
        },
      },
      take: limit,
      orderBy: { performanceScore: "desc" },
    });

    return advisors;
  }

  // Eliminar asesor
  async deleteAdvisor(id: string): Promise<void> {
    const advisor = await prisma.advisor.findUnique({
      where: { id },
    });

    if (!advisor) {
      throw new Error("Asesor no encontrado");
    }

    // Verificar que no tenga cotizaciones asignadas
    const assignedQuotations = await prisma.advisorQuotation.count({
      where: { advisorId: id },
    });

    if (assignedQuotations > 0) {
      throw new Error("No se puede eliminar un asesor con cotizaciones asignadas");
    }

    await prisma.advisor.delete({
      where: { id },
    });
  }
}

export const advisorService = new AdvisorService();
