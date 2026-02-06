/**
 * Repositorio de Pagos
 *
 * Centraliza todas las operaciones de acceso a datos de pagos.
 */

import type {
  Prisma,
  PrismaClient,
  Payment,
  PaymentStatus,
  PaymentProvider,
  PaymentMethod,
  ProofStatus,
} from "@prisma/client";
import { BaseRepository } from "@/modules/core/repositories/base.repository";
import type { PaymentFilters, PaymentWithRelations, PaymentListResponse } from "../types";

// ============================================================================
// DTOs del Repositorio
// ============================================================================

export interface CreatePaymentRepoDTO {
  orderId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  provider: PaymentProvider;
  transactionId?: string;
  metadata?: Record<string, any>;
}

export interface UpdatePaymentRepoDTO {
  status?: PaymentStatus;
  amount?: number;
  transactionId?: string;
  metadata?: Record<string, any>;
  updatedAt?: Date;
}

// ============================================================================
// Repositorio
// ============================================================================

export class PaymentRepository extends BaseRepository<
  Payment,
  CreatePaymentRepoDTO,
  UpdatePaymentRepoDTO
> {
  protected modelName = "payment";

  constructor(prisma: PrismaClient) {
    super(prisma);
  }

  // ==========================================================================
  // Includes optimizados
  // ==========================================================================

  private getDetailedInclude() {
    return {
      order: {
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
      },
      paymentProofs: {
        include: {
          uploader: {
            select: {
              name: true,
              customId: true,
            },
          },
          verifier: {
            select: {
              name: true,
              customId: true,
            },
          },
        },
      },
    };
  }

  private getListInclude() {
    return {
      order: {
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
      },
    };
  }

  // ==========================================================================
  // Métodos de Búsqueda
  // ==========================================================================

  /**
   * Busca pago con todos los detalles
   */
  async findByIdWithDetails(id: string): Promise<PaymentWithRelations | null> {
    return this.prisma.payment.findUnique({
      where: { id },
      include: this.getDetailedInclude(),
    }) as Promise<PaymentWithRelations | null>;
  }

  /**
   * Busca pago por transactionId
   */
  async findByTransactionId(transactionId: string): Promise<Payment | null> {
    return this.prisma.payment.findFirst({
      where: { transactionId },
    });
  }

  /**
   * Busca pagos por orderId
   */
  async findByOrderId(orderId: string): Promise<PaymentWithRelations[]> {
    return this.prisma.payment.findMany({
      where: { orderId },
      include: this.getListInclude(),
      orderBy: { createdAt: "desc" },
    }) as Promise<PaymentWithRelations[]>;
  }

  /**
   * Busca pagos por estado
   */
  async findByStatus(status: PaymentStatus): Promise<Payment[]> {
    return this.prisma.payment.findMany({
      where: { status },
      orderBy: { createdAt: "desc" },
    });
  }

  // ==========================================================================
  // Métodos de Listado con Filtros
  // ==========================================================================

  /**
   * Lista pagos con filtros y paginación
   */
  async findWithFilters(filters: PaymentFilters): Promise<PaymentListResponse> {
    const {
      orderId,
      status,
      provider,
      paymentMethod,
      dateFrom,
      dateTo,
      page: rawPage = 1,
      limit: rawLimit = 10,
    } = filters;

    // Asegurar que limit y page sean números (pueden venir como string desde query params)
    const page =
      typeof rawPage === "string"
        ? parseInt(rawPage, 10) || 1
        : typeof rawPage === "number"
          ? rawPage
          : 1;
    const limit =
      typeof rawLimit === "string"
        ? parseInt(rawLimit, 10) || 10
        : typeof rawLimit === "number"
          ? rawLimit
          : 10;

    // Validar que limit esté en un rango válido
    const numericLimit = limit > 0 && limit <= 100 ? limit : 10;
    const skip = (page - 1) * numericLimit;

    const where: any = {};

    if (orderId) where.orderId = orderId;
    if (status) where.status = status;
    if (provider) where.provider = provider;

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = dateFrom;
      if (dateTo) where.createdAt.lte = dateTo;
    }

    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        include: this.getListInclude(),
        skip,
        take: numericLimit,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return {
      payments: payments as PaymentWithRelations[],
      total,
      page,
      limit: numericLimit,
      totalPages: Math.ceil(total / numericLimit),
    };
  }

  // ==========================================================================
  // Métodos de Actualización
  // ==========================================================================

  /**
   * Actualiza estado del pago
   */
  async updateStatus(id: string, status: PaymentStatus): Promise<Payment> {
    return this.update(id, { status });
  }

  /**
   * Actualiza pago con metadata
   */
  async updateWithMetadata(
    id: string,
    data: UpdatePaymentRepoDTO,
    existingMetadata?: Record<string, any>
  ): Promise<Payment> {
    return this.prisma.payment.update({
      where: { id },
      data: {
        ...data,
        metadata: {
          ...(existingMetadata || {}),
          ...(data.metadata || {}),
        },
        updatedAt: new Date(),
      },
    });
  }

  // ==========================================================================
  // Métodos de Payment Proof
  // ==========================================================================

  /**
   * Crea comprobante de pago
   */
  async createPaymentProof(data: {
    paymentId: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    fileUrl: string;
    uploadedBy: string;
    status: ProofStatus;
  }): Promise<any> {
    return this.prisma.paymentProof.create({
      data,
      include: {
        payment: {
          include: {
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
        },
        uploader: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    });
  }

  /**
   * Busca comprobante por ID
   */
  async findPaymentProofById(id: string): Promise<any | null> {
    return this.prisma.paymentProof.findUnique({
      where: { id },
      include: {
        payment: true,
      },
    });
  }

  /**
   * Actualiza comprobante de pago
   */
  async updatePaymentProof(
    id: string,
    data: {
      status: ProofStatus;
      verifiedBy?: string;
      verifiedAt?: Date;
      rejectionReason?: string | null;
    }
  ): Promise<any> {
    const updateData: Prisma.PaymentProofUpdateInput = {
      status: data.status,
      verifiedAt: data.verifiedAt,
      rejectionReason: data.rejectionReason,
      ...(data.verifiedBy ? { verifier: { connect: { id: data.verifiedBy } } } : {}),
    };
    return this.prisma.paymentProof.update({
      where: { id },
      data: updateData,
      include: {
        payment: {
          include: {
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
        },
        uploader: {
          select: {
            name: true,
            customId: true,
          },
        },
        verifier: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    });
  }

  // ==========================================================================
  // Métodos de Estadísticas
  // ==========================================================================

  /**
   * Obtiene estadísticas de pagos
   */
  async getStats() {
    const [
      totalPayments,
      paymentsByStatus,
      paymentsByProvider,
      totalAmount,
      averageAmount,
      paymentsByMonth,
    ] = await Promise.all([
      this.count(),
      this.prisma.payment.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
      this.prisma.payment.groupBy({
        by: ["provider"],
        _count: { provider: true },
      }),
      this.prisma.payment.aggregate({
        _sum: { amount: true },
      }),
      this.prisma.payment.aggregate({
        _avg: { amount: true },
      }),
      this.prisma.payment.groupBy({
        by: ["createdAt"],
        _count: { createdAt: true },
        _sum: { amount: true },
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth() - 11, 1),
          },
        },
      }),
    ]);

    return {
      totalPayments,
      paymentsByStatus: paymentsByStatus.reduce(
        (acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        },
        {} as Record<string, number>
      ),
      paymentsByProvider: paymentsByProvider.reduce(
        (acc, item) => {
          acc[item.provider] = item._count.provider;
          return acc;
        },
        {} as Record<string, number>
      ),
      totalAmount: Number(totalAmount._sum.amount || 0),
      averageAmount: Number(averageAmount._avg.amount || 0),
      paymentsByMonth,
    };
  }

  // ==========================================================================
  // Bank Accounts
  // ==========================================================================

  /**
   * Obtiene cuentas bancarias activas
   */
  async getBankAccounts(): Promise<any[]> {
    return this.prisma.bankAccountConfig.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });
  }
}

export default PaymentRepository;
