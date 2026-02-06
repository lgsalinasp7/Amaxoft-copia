/**
 * Repositorio de Cotizaciones
 *
 * Centraliza todas las operaciones de acceso a datos de cotizaciones.
 * Extiende BaseRepository para operaciones CRUD genéricas.
 */

import type { PrismaClient, Quotation, QuotationStatus } from "@prisma/client";
import {
  BaseRepository,
  type FindManyOptions,
  type PaginatedResult,
} from "@/modules/core/repositories/base.repository";
import type { QuotationFilters, QuotationWithRelations } from "../types";

// ============================================================================
// DTOs del Repositorio
// ============================================================================

export interface CreateQuotationRepoDTO {
  clientEmail: string;
  clientName: string;
  clientPhone: string;
  clientCompany?: string;
  membershipId?: string | null;
  contractPlanId?: string | null;
  userId?: string | null;
  status?: QuotationStatus;
  consecutiveNumber: string;
  subtotal: number;
  subtotalProducts: number;
  subtotalServices: number;
  membershipPrice: number;
  membershipDiscount: number;
  contractDiscount: number;
  totalDiscount: number;
  finalTotal: number;
  totalBaseImpuesto: number;
  taxAmount: number;
  grandTotal: number;
  validity: Date;
  discountCodeId?: string;
  temporaryEmail?: string | null;
  temporaryPhone?: string | null;
}

export interface UpdateQuotationRepoDTO {
  clientEmail?: string;
  clientName?: string;
  clientPhone?: string;
  membershipId?: string | null;
  contractPlanId?: string | null;
  userId?: string | null;
  status?: QuotationStatus;
  subtotal?: number;
  discount?: number;
  taxes?: number;
  finalTotal?: number;
  validity?: Date;
  notes?: string;
  authorizedAt?: Date | null;
  authorizedBy?: string | null;
  paidAt?: Date | null;
  reopenedAt?: Date | null;
  reopenedBy?: string | null;
  dismissalReason?: string;
  discountCodeId?: string;
}

// ============================================================================
// Repositorio
// ============================================================================

export class QuotationRepository extends BaseRepository<
  Quotation,
  CreateQuotationRepoDTO,
  UpdateQuotationRepoDTO
> {
  protected modelName = "quotation";

  constructor(prisma: PrismaClient) {
    super(prisma);
  }

  // ==========================================================================
  // Include optimizado para queries
  // ==========================================================================

  private getDetailedInclude() {
    return {
      user: {
        select: {
          id: true,
          name: true,
          customId: true,
          email: true,
        },
      },
      membership: true,
      contractPlan: true,
      discountCode: true,
      quotationItems: {
        include: {
          product: true,
        },
      },
      quotationServiceItems: {
        include: {
          service: true,
        },
      },
      statusHistory: {
        include: {
          quotation: {
            select: {
              user: {
                select: {
                  name: true,
                  customId: true,
                },
              },
            },
          },
        },
        orderBy: { changedAt: "desc" as const },
      },
      advisorQuotations: {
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
        },
      },
    };
  }

  private getListInclude() {
    return {
      user: {
        select: {
          id: true,
          name: true,
          customId: true,
          email: true,
        },
      },
      membership: {
        select: {
          id: true,
          name: true,
          price: true,
          discount: true,
        },
      },
      contractPlan: {
        select: {
          id: true,
          name: true,
          duration: true,
          discount: true,
        },
      },
      discountCode: {
        select: {
          id: true,
          code: true,
          discountType: true,
          discountValue: true,
        },
      },
      quotationItems: {
        select: {
          id: true,
          quantity: true,
          unitPrice: true,
          totalPrice: true,
          product: {
            select: {
              id: true,
              name: true,
              basePrice: true,
              imageThumbnail: true,
            },
          },
        },
      },
      quotationServiceItems: {
        select: {
          id: true,
          quantity: true,
          unitPrice: true,
          totalPrice: true,
          service: {
            select: {
              id: true,
              name: true,
              price: true,
            },
          },
        },
      },
      advisorQuotations: {
        select: {
          id: true,
          advisorId: true,
          advisor: {
            select: {
              id: true,
              advisorType: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  customId: true,
                },
              },
            },
          },
        },
      },
    };
  }

  // ==========================================================================
  // Métodos de Búsqueda
  // ==========================================================================

  /**
   * Busca cotización por número consecutivo
   */
  async findByConsecutiveNumber(consecutiveNumber: string): Promise<Quotation | null> {
    return this.prisma.quotation.findUnique({
      where: { consecutiveNumber },
    });
  }

  /**
   * Busca cotización con todos los detalles
   */
  async findByIdWithDetails(id: string): Promise<QuotationWithRelations | null> {
    return this.prisma.quotation.findUnique({
      where: { id },
      include: this.getDetailedInclude(),
    }) as Promise<QuotationWithRelations | null>;
  }

  /**
   * Busca cotizaciones por email de cliente
   */
  async findByClientEmail(email: string): Promise<Quotation[]> {
    return this.prisma.quotation.findMany({
      where: { clientEmail: email.toLowerCase() },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Busca cotizaciones por usuario
   */
  async findByUserId(userId: string): Promise<Quotation[]> {
    return this.prisma.quotation.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Busca cotizaciones asignadas a un asesor
   */
  async findByAdvisorId(advisorId: string): Promise<QuotationWithRelations[]> {
    return this.prisma.quotation.findMany({
      where: {
        advisorQuotations: {
          some: { advisorId },
        },
      },
      include: this.getListInclude(),
      orderBy: { createdAt: "desc" },
    }) as Promise<QuotationWithRelations[]>;
  }

  /**
   * Busca cotizaciones por estado
   */
  async findByStatus(status: QuotationStatus): Promise<Quotation[]> {
    return this.prisma.quotation.findMany({
      where: { status },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Busca cotizaciones abiertas sin asignar
   */
  async findOpenUnassigned(): Promise<QuotationWithRelations[]> {
    return this.prisma.quotation.findMany({
      where: {
        status: "OPEN",
        advisorQuotations: {
          none: {},
        },
      },
      include: this.getListInclude(),
      orderBy: { createdAt: "asc" },
    }) as Promise<QuotationWithRelations[]>;
  }

  /**
   * Busca cotizaciones expiradas
   */
  async findExpired(): Promise<Quotation[]> {
    return this.prisma.quotation.findMany({
      where: {
        status: "OPEN",
        validity: { lt: new Date() },
      },
      orderBy: { validity: "asc" },
    });
  }

  /**
   * Busca cotizaciones por rango de fecha
   */
  async findByDateRange(startDate: Date, endDate: Date): Promise<Quotation[]> {
    return this.prisma.quotation.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Busca cotizaciones temporales por email
   */
  async findTemporaryByEmail(email: string): Promise<Quotation[]> {
    return this.prisma.quotation.findMany({
      where: {
        clientEmail: email.toLowerCase(),
        userId: null,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // ==========================================================================
  // Métodos de Listado con Filtros
  // ==========================================================================

  /**
   * Lista cotizaciones con filtros y paginación
   */
  async findWithFilters(
    filters: QuotationFilters,
    user?: { id: string; role: string }
  ): Promise<{
    quotations: QuotationWithRelations[];
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
    cursor?: string | null;
    hasMore?: boolean;
  }> {
    const {
      userId,
      status,
      membershipId,
      contractPlanId,
      advisorId,
      search,
      dateFrom,
      dateTo,
      page,
      limit: rawLimit = 10,
      cursor,
    } = filters;

    // Asegurar que limit y page sean números (pueden venir como string desde query params)
    const limit =
      typeof rawLimit === "string"
        ? parseInt(rawLimit, 10) || 10
        : typeof rawLimit === "number"
          ? rawLimit
          : 10;
    const pageNum =
      typeof page === "string" ? parseInt(page, 10) || 1 : typeof page === "number" ? page : 1;

    const where: any = {};
    const baseConditions: any[] = [];

    // Construir condiciones base
    if (userId) baseConditions.push({ userId });
    if (status) baseConditions.push({ status });
    if (membershipId) baseConditions.push({ membershipId });
    if (contractPlanId) baseConditions.push({ contractPlanId });

    if (dateFrom || dateTo) {
      const dateCondition: any = {};
      if (dateFrom) dateCondition.gte = dateFrom;
      if (dateTo) dateCondition.lte = dateTo;
      baseConditions.push({ createdAt: dateCondition });
    }

    // Manejar búsqueda
    if (search) {
      baseConditions.push({
        OR: [
          { consecutiveNumber: { contains: search, mode: "insensitive" } },
          { clientName: { contains: search, mode: "insensitive" } },
          { clientEmail: { contains: search, mode: "insensitive" } },
          { clientCompany: { contains: search, mode: "insensitive" } },
        ],
      });
    }

    // Si es un asesor, mostrar asignadas + disponibles
    if (advisorId && user && ["ASIN", "ASEX"].includes(user.role)) {
      const advisorConditions = [
        {
          AND: [
            ...baseConditions,
            {
              advisorQuotations: {
                some: { advisorId },
              },
            },
          ],
        },
        {
          AND: [
            ...baseConditions,
            {
              status: "OPEN" as QuotationStatus,
              advisorQuotations: {
                none: {},
              },
            },
          ],
        },
      ];
      where.OR = advisorConditions;
    } else {
      Object.assign(where, ...baseConditions);
      if (advisorId) {
        where.advisorQuotations = {
          some: { advisorId },
        };
      }
    }

    // Usar cursor pagination si se proporciona cursor
    const useCursorPagination = !!cursor;
    // Asegurar que limit sea un número válido (ya está validado arriba, pero por seguridad)
    const numericLimit = limit > 0 && limit <= 100 ? limit : 10;
    const take = numericLimit + (useCursorPagination ? 1 : 0);

    const queryOptions: any = {
      where,
      include: this.getListInclude(),
      take,
      orderBy: { createdAt: "desc" },
    };

    if (useCursorPagination) {
      queryOptions.cursor = { id: cursor };
      queryOptions.skip = 1;
    } else if (pageNum !== undefined) {
      queryOptions.skip = (pageNum - 1) * numericLimit;
    }

    const [quotations, total] = await Promise.all([
      this.prisma.quotation.findMany(queryOptions),
      useCursorPagination ? Promise.resolve(0) : this.prisma.quotation.count({ where }),
    ]);

    // Cursor pagination
    if (useCursorPagination) {
      const hasMore = quotations.length > numericLimit;
      const items = hasMore ? quotations.slice(0, -1) : quotations;
      const nextCursor = hasMore ? items[items.length - 1]?.id : null;

      return {
        quotations: items as QuotationWithRelations[],
        cursor: nextCursor,
        hasMore: !!hasMore,
      };
    }

    // Offset pagination
    return {
      quotations: quotations as QuotationWithRelations[],
      total,
      page: pageNum || 1,
      limit: numericLimit,
      totalPages: total > 0 ? Math.ceil(total / numericLimit) : 0,
    };
  }

  // ==========================================================================
  // Métodos de Actualización
  // ==========================================================================

  /**
   * Actualiza estado de cotización
   */
  async updateStatus(id: string, status: QuotationStatus): Promise<Quotation> {
    const updateData: UpdateQuotationRepoDTO = { status };

    switch (status) {
      case "AUTHORIZED":
        updateData.authorizedAt = new Date();
        break;
      case "PAID":
        updateData.paidAt = new Date();
        break;
    }

    return this.update(id, updateData);
  }

  /**
   * Vincula cotización a usuario registrado
   */
  async linkToUser(id: string, userId: string): Promise<Quotation> {
    return this.update(id, { userId });
  }

  /**
   * Vincula cotizaciones temporales a usuario
   */
  async linkTemporaryToUser(email: string, userId: string): Promise<{ count: number }> {
    return this.prisma.quotation.updateMany({
      where: {
        clientEmail: email.toLowerCase(),
        userId: null,
      },
      data: { userId },
    });
  }

  // ==========================================================================
  // Métodos de Historial
  // ==========================================================================

  /**
   * Crea registro de historial de estado
   */
  async createStatusHistory(
    quotationId: string,
    status: QuotationStatus,
    changedBy: string,
    reason: string
  ): Promise<void> {
    await this.prisma.quotationStatusHistory.create({
      data: {
        quotationId,
        status,
        changedBy,
        reason,
      },
    });
  }

  /**
   * Obtiene historial de estados
   */
  async getStatusHistory(quotationId: string) {
    return this.prisma.quotationStatusHistory.findMany({
      where: { quotationId },
      include: {
        quotation: {
          select: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
      },
      orderBy: { changedAt: "desc" },
    });
  }

  // ==========================================================================
  // Métodos de Estadísticas
  // ==========================================================================

  /**
   * Obtiene estadísticas de cotizaciones
   */
  async getStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    totalValue: number;
    avgValue: number;
  }> {
    const [total, open, assigned, authorized, paid, dismissed, expired, closed, aggregate] =
      await Promise.all([
        this.count(),
        this.count({ status: "OPEN" } as any),
        this.count({ status: "ASSIGNED" } as any),
        this.count({ status: "AUTHORIZED" } as any),
        this.count({ status: "PAID" } as any),
        this.count({ status: "DISMISSED" } as any),
        this.count({ status: "EXPIRED" } as any),
        this.count({ status: "CLOSED" } as any),
        this.prisma.quotation.aggregate({
          _sum: { finalTotal: true },
          _avg: { finalTotal: true },
        }),
      ]);

    return {
      total,
      byStatus: {
        OPEN: open,
        ASSIGNED: assigned,
        AUTHORIZED: authorized,
        PAID: paid,
        DISMISSED: dismissed,
        EXPIRED: expired,
        CLOSED: closed,
      },
      totalValue: Number(aggregate._sum?.finalTotal || 0),
      avgValue: Number(aggregate._avg?.finalTotal || 0),
    };
  }

  /**
   * Obtiene el último número consecutivo
   */
  async getLastConsecutiveNumber(): Promise<string | null> {
    const lastQuotation = await this.prisma.quotation.findFirst({
      orderBy: { consecutiveNumber: "desc" },
      select: { consecutiveNumber: true },
    });
    return lastQuotation?.consecutiveNumber || null;
  }
}

export default QuotationRepository;
