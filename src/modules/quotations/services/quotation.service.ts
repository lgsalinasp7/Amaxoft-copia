/**
 * Servicio de Cotizaciones
 *
 * Contiene la lógica de negocio principal para cotizaciones.
 */

import { QuotationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { quotationRepository } from "../repository";
import { pricingService } from "./pricing.service";
import type {
  CreateQuotationDTO,
  UpdateQuotationDTO,
  QuotationFilters,
  QuotationListResponse,
  QuotationWithRelations,
  QuotationStats,
} from "../types";

export class QuotationService {
  // ==========================================================================
  // Generación de Consecutivo
  // ==========================================================================

  /**
   * Genera número consecutivo de cotización
   */
  async generateConsecutiveNumber(): Promise<string> {
    const lastNumber = await quotationRepository.getLastConsecutiveNumber();

    let nextNumber = 1;
    if (lastNumber) {
      const parsed = parseInt(lastNumber.split("-")[1]);
      nextNumber = parsed + 1;
    }

    return `COT-${nextNumber.toString().padStart(6, "0")}`;
  }

  // ==========================================================================
  // Operaciones CRUD
  // ==========================================================================

  /**
   * Crea una nueva cotización
   */
  async createQuotation(data: CreateQuotationDTO): Promise<QuotationWithRelations> {
    logger.debug(
      {
        userId: data.userId,
        membershipId: data.membershipId,
        contractPlanId: data.contractPlanId,
        productsCount: data.products.length,
      },
      "Starting quotation creation"
    );

    // Resolver ID real del plan de contrato
    const realContractPlanId = await pricingService.resolveContractPlanId(data.contractPlanId);

    // Generar número consecutivo
    const consecutiveNumber = await this.generateConsecutiveNumber();
    logger.debug({ consecutiveNumber }, "Consecutive number generated");

    // Calcular precios
    const pricing = await pricingService.calculatePricing(
      data.products,
      data.membershipId || null,
      realContractPlanId || null,
      data.discountCodeId,
      data.services || []
    );
    logger.debug(
      { grandTotal: pricing.grandTotal, finalTotal: pricing.finalTotal },
      "Pricing calculated"
    );

    // Fecha de validez (30 días)
    const validity = new Date();
    validity.setDate(validity.getDate() + 30);

    // Crear cotización
    const quotation = await prisma.quotation.create({
      data: {
        userId: data.userId,
        membershipId: data.membershipId || null,
        contractPlanId: realContractPlanId || null,
        subtotal: pricing.subtotal,
        subtotalProducts: pricing.subtotalProducts,
        subtotalServices: pricing.subtotalServices,
        membershipPrice: pricing.membershipPrice,
        membershipDiscount: pricing.membershipDiscount,
        contractDiscount: pricing.contractDiscount,
        totalDiscount: pricing.totalDiscount,
        finalTotal: pricing.finalTotal,
        totalBaseImpuesto: pricing.totalBaseImpuesto,
        taxAmount: pricing.taxes,
        grandTotal: pricing.grandTotal,
        status: QuotationStatus.OPEN,
        validity,
        clientName: data.clientName,
        clientEmail: data.clientEmail,
        clientPhone: data.clientPhone,
        clientCompany: data.clientCompany || "",
        consecutiveNumber,
        discountCodeId: data.discountCodeId,
        temporaryEmail: data.temporaryEmail || null,
        temporaryPhone: data.temporaryPhone || null,
        quotationItems: {
          create: data.products.map((product) => ({
            productId: product.productId,
            quantity: product.quantity,
            unitPrice: product.unitPrice,
            totalPrice: product.unitPrice * product.quantity,
          })),
        },
        quotationServiceItems:
          data.services && data.services.length > 0
            ? {
                create: data.services.map((service) => ({
                  serviceId: service.serviceId,
                  quantity: service.quantity,
                  unitPrice: service.unitPrice,
                  totalPrice: service.unitPrice * service.quantity,
                })),
              }
            : undefined,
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
      },
    });

    // Crear historial de estado
    await quotationRepository.createStatusHistory(
      quotation.id,
      QuotationStatus.OPEN,
      data.userId || "system",
      "Cotización creada"
    );

    return quotation as QuotationWithRelations;
  }

  /**
   * Obtiene cotización por ID
   */
  async getQuotationById(id: string): Promise<QuotationWithRelations | null> {
    return quotationRepository.findByIdWithDetails(id);
  }

  /**
   * Lista cotizaciones con filtros
   */
  async getQuotations(
    filters: QuotationFilters = {},
    user?: { id: string; role: string }
  ): Promise<QuotationListResponse> {
    return quotationRepository.findWithFilters(filters, user);
  }

  /**
   * Actualiza cotización
   */
  async updateQuotation(
    id: string,
    data: UpdateQuotationDTO,
    updatedBy: string
  ): Promise<QuotationWithRelations> {
    const quotation = await quotationRepository.findById(id);

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    // Verificar permisos para cerrar
    if (data.status === QuotationStatus.CLOSED && quotation.status !== "CLOSED") {
      const user = await prisma.user.findUnique({
        where: { id: updatedBy },
      });

      if (!user || !["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role)) {
        throw new Error("No tienes permisos para cerrar cotizaciones");
      }
    }

    // Recalcular precios si se cambia código de descuento
    let updateData: any = { ...data };
    if (data.discountCodeId) {
      const pricingUpdate = await this.recalculatePricing(id, data.discountCodeId);
      updateData = { ...updateData, ...pricingUpdate };
    }

    const updatedQuotation = await prisma.quotation.update({
      where: { id },
      data: updateData,
      include: {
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
      },
    });

    // Crear historial si cambió el estado
    if (data.status && data.status !== quotation.status) {
      await quotationRepository.createStatusHistory(
        id,
        data.status,
        updatedBy,
        data.dismissalReason || `Estado cambiado a ${data.status}`
      );
    }

    return updatedQuotation as QuotationWithRelations;
  }

  /**
   * Elimina cotización
   */
  async deleteQuotation(id: string, deletedBy: string): Promise<void> {
    const quotation = await quotationRepository.findById(id);

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    if (quotation.status !== "OPEN") {
      throw new Error("Solo se pueden eliminar cotizaciones abiertas");
    }

    await quotationRepository.delete(id);
  }

  // ==========================================================================
  // Operaciones de Estado
  // ==========================================================================

  /**
   * Reabre cotización cerrada
   */
  async reopenQuotation(
    id: string,
    reopenedBy: string,
    reason: string
  ): Promise<QuotationWithRelations> {
    const quotation = await quotationRepository.findById(id);

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    if (quotation.status !== "CLOSED") {
      throw new Error("Solo se pueden reabrir cotizaciones cerradas");
    }

    // Verificar permisos
    const user = await prisma.user.findUnique({
      where: { id: reopenedBy },
    });

    if (!user || !["ADM1", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role)) {
      throw new Error("No tienes permisos para reabrir cotizaciones");
    }

    const updatedQuotation = await prisma.quotation.update({
      where: { id },
      data: {
        status: QuotationStatus.OPEN,
        reopenedBy,
        reopenedAt: new Date(),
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
      },
    });

    await quotationRepository.createStatusHistory(
      id,
      QuotationStatus.OPEN,
      reopenedBy,
      `Reabierta: ${reason}`
    );

    return updatedQuotation as QuotationWithRelations;
  }

  /**
   * Autoriza cotización
   */
  async authorizeQuotation(
    id: string,
    authorizedBy: string
  ): Promise<QuotationWithRelations> {
    const quotation = await quotationRepository.findById(id);

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    if (quotation.status !== "PENDING_AUTHORIZATION") {
      throw new Error("La cotización no está pendiente de autorización");
    }

    const updatedQuotation = await prisma.quotation.update({
      where: { id },
      data: {
        status: QuotationStatus.AUTHORIZED,
        authorizedBy,
        authorizedAt: new Date(),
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
      },
    });

    await quotationRepository.createStatusHistory(
      id,
      QuotationStatus.AUTHORIZED,
      authorizedBy,
      "Cotización autorizada"
    );

    return updatedQuotation as QuotationWithRelations;
  }

  /**
   * Marca cotización como pagada
   */
  async markAsPaid(id: string, paidBy: string): Promise<QuotationWithRelations> {
    const quotation = await quotationRepository.findById(id);

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    const updatedQuotation = await prisma.quotation.update({
      where: { id },
      data: {
        status: QuotationStatus.PAID,
        paidAt: new Date(),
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
      },
    });

    await quotationRepository.createStatusHistory(
      id,
      QuotationStatus.PAID,
      paidBy,
      "Cotización marcada como pagada"
    );

    return updatedQuotation as QuotationWithRelations;
  }

  // ==========================================================================
  // Estadísticas
  // ==========================================================================

  /**
   * Obtiene historial de estados
   */
  async getQuotationHistory(id: string) {
    return quotationRepository.getStatusHistory(id);
  }

  /**
   * Obtiene estadísticas de cotizaciones
   */
  async getQuotationStats(): Promise<QuotationStats> {
    const [totalQuotations, quotationsByStatus, quotationsByMonth, totalValue, averageValue] =
      await Promise.all([
        prisma.quotation.count(),
        prisma.quotation.groupBy({
          by: ["status"],
          _count: { status: true },
        }),
        prisma.quotation.groupBy({
          by: ["createdAt"],
          _count: { createdAt: true },
          _sum: { finalTotal: true },
          where: {
            createdAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth() - 11, 1),
            },
          },
        }),
        prisma.quotation.aggregate({
          _sum: { finalTotal: true },
        }),
        prisma.quotation.aggregate({
          _avg: { finalTotal: true },
        }),
      ]);

    return {
      totalQuotations,
      quotationsByStatus: quotationsByStatus.reduce(
        (acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        },
        {} as Record<string, number>
      ),
      quotationsByMonth,
      totalValue: Number(totalValue._sum.finalTotal || 0),
      averageValue: Number(averageValue._avg.finalTotal || 0),
    };
  }

  // ==========================================================================
  // Métodos Privados
  // ==========================================================================

  /**
   * Recalcula precios de cotización
   */
  private async recalculatePricing(
    quotationId: string,
    discountCodeId?: string
  ): Promise<Partial<any>> {
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        quotationItems: true,
        quotationServiceItems: true,
      },
    });

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    const products = quotation.quotationItems.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
    }));

    const services = quotation.quotationServiceItems.map((item) => ({
      serviceId: item.serviceId,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
    }));

    const pricing = await pricingService.calculatePricing(
      products,
      quotation.membershipId,
      quotation.contractPlanId,
      discountCodeId,
      services
    );

    return {
      subtotal: pricing.subtotal,
      membershipDiscount: pricing.membershipDiscount,
      contractDiscount: pricing.contractDiscount,
      totalDiscount: pricing.totalDiscount,
      finalTotal: pricing.finalTotal,
    };
  }
}

// Instancia singleton
export const quotationService = new QuotationService();
