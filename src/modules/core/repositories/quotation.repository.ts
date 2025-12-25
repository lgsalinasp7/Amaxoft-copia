/**
 * Repositorio de Cotizaciones
 *
 * Centraliza las queries de cotizaciones.
 */

import type { PrismaClient, Quotation, QuotationStatus } from "@prisma/client";
import { BaseRepository } from "./base.repository";

export interface CreateQuotationDTO {
  clientEmail: string;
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
}

export interface UpdateQuotationDTO {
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
  paidAt?: Date | null;
}

export class QuotationRepository extends BaseRepository<
  Quotation,
  CreateQuotationDTO,
  UpdateQuotationDTO
> {
  protected modelName = "quotation";

  constructor(prisma: PrismaClient) {
    super(prisma);
  }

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
  async findByIdWithDetails(id: string): Promise<Quotation | null> {
    return (this.prisma.quotation as any).findUnique({
      where: { id },
      include: {
        user: true,
        membership: true,
        contractPlan: true,
        assignedTo: true,
        items: {
          include: {
            product: true,
          },
        },
        serviceItems: {
          include: {
            service: true,
          },
        },
      },
    });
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
   * Busca cotizaciones asignadas a un asesor (a través de AdvisorQuotation)
   */
  async findByAssignedTo(advisorId: string): Promise<Quotation[]> {
    return (this.prisma.quotation as any).findMany({
      where: {
        advisorQuotations: {
          some: { advisorId },
        },
      },
      orderBy: { createdAt: "desc" },
    });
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
   * Busca cotizaciones abiertas (sin asignar)
   */
  async findOpenUnassigned(): Promise<Quotation[]> {
    return (this.prisma.quotation as any).findMany({
      where: {
        status: "OPEN",
        advisorQuotations: {
          none: {},
        },
      },
      orderBy: { createdAt: "asc" },
    });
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
   * Actualiza estado de cotización
   */
  async updateStatus(id: string, status: QuotationStatus): Promise<Quotation> {
    const updateData: UpdateQuotationDTO = { status };

    // Agregar timestamps según el estado
    switch (status) {
      case "AUTHORIZED":
        updateData.authorizedAt = new Date();
        break;
      case "PAID":
        updateData.paidAt = new Date();
        break;
      case "DISMISSED":
        // DISMISSED es el estado equivalente a rechazado/cancelado
        break;
    }

    return this.update(id, updateData);
  }

  /**
   * Asigna cotización a asesor (crea AdvisorQuotation)
   * Nota: La asignación real se hace a través del servicio de advisorService
   * Este método es solo para actualizar el estado de la cotización
   */
  async assignAndUpdateStatus(id: string): Promise<Quotation> {
    return this.update(id, { status: "ASSIGNED" });
  }

  /**
   * Vincula cotización a usuario registrado
   */
  async linkToUser(id: string, userId: string): Promise<Quotation> {
    return this.update(id, { userId });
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
        (this.prisma.quotation as any).aggregate({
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
      totalValue: aggregate._sum?.finalTotal || 0,
      avgValue: aggregate._avg?.finalTotal || 0,
    };
  }
}

export default QuotationRepository;
