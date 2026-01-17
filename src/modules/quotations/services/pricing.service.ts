/**
 * Servicio de Cálculo de Precios
 *
 * Responsabilidad única: calcular precios de cotizaciones.
 */

import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { ValidationError } from "@/lib/errors";
import type { QuotationPricing, QuotationProduct, QuotationService } from "../types";

const TAX_RATE = 0.19; // IVA Colombia 19%

export class PricingService {
  /**
   * Calcula los precios de una cotización
   */
  async calculatePricing(
    products: QuotationProduct[],
    membershipId?: string | null,
    contractPlanId?: string | null,
    discountCodeId?: string,
    services?: QuotationService[]
  ): Promise<QuotationPricing> {
    const servicesList = services || [];

    logger.debug(
      {
        membershipId: membershipId || null,
        contractPlanId: contractPlanId || null,
        productsCount: products.length,
        servicesCount: servicesList.length,
      },
      "Starting pricing calculation"
    );

    // Calcular subtotales
    const productSubtotal = products.reduce(
      (sum, product) => sum + product.unitPrice * product.quantity,
      0
    );

    const serviceSubtotal = servicesList.reduce(
      (sum, service) => sum + service.unitPrice * service.quantity,
      0
    );

    const subtotal = productSubtotal + serviceSubtotal;

    // Sin membresía: calcular precios sin descuentos
    if (!membershipId) {
      return this.calculateWithoutMembership(subtotal, productSubtotal, serviceSubtotal);
    }

    // Con membresía: calcular con descuentos
    return this.calculateWithMembership(
      subtotal,
      productSubtotal,
      serviceSubtotal,
      membershipId,
      contractPlanId,
      discountCodeId
    );
  }

  /**
   * Calcula precios sin membresía (sin descuentos)
   */
  private calculateWithoutMembership(
    subtotal: number,
    productSubtotal: number,
    serviceSubtotal: number
  ): QuotationPricing {
    logger.debug({}, "Calculating prices without membership (no discounts)");

    const membershipDiscount = 0;
    const contractDiscount = 0;
    const totalDiscount = 0;
    const finalTotal = subtotal;
    const totalBaseImpuesto = finalTotal;
    const taxes = finalTotal * TAX_RATE;
    const subtotalWithTaxes = finalTotal + taxes;
    const grandTotal = subtotalWithTaxes;

    return {
      subtotal,
      subtotalProducts: productSubtotal,
      subtotalServices: serviceSubtotal,
      membershipPrice: 0,
      membershipDiscount,
      contractDiscount,
      totalDiscount,
      finalTotal,
      totalBaseImpuesto,
      taxes,
      subtotalWithTaxes,
      grandTotal,
    };
  }

  /**
   * Calcula precios con membresía (con descuentos)
   */
  private async calculateWithMembership(
    subtotal: number,
    productSubtotal: number,
    serviceSubtotal: number,
    membershipId: string,
    contractPlanId?: string | null,
    discountCodeId?: string
  ): Promise<QuotationPricing> {
    // Buscar membresía y plan de contrato en paralelo
    const [contractPlanResult, membership] = await Promise.all([
      this.resolveContractPlan(contractPlanId),
      prisma.membership.findUnique({ where: { id: membershipId } }),
    ]);

    const contractPlan = contractPlanResult;

    logger.debug(
      {
        membershipFound: !!membership,
        membershipName: membership?.name,
        contractPlanFound: !!contractPlan,
        contractPlanName: contractPlan?.name,
      },
      "Membership and contract plan lookup completed"
    );

    if (!membership) {
      logger.error({ membershipId }, "Membership not found");
      throw new Error(
        "Membresía no encontrada. Por favor recarga la página (F5) y vuelve a seleccionar la membresía."
      );
    }

    if (membershipId && !contractPlan) {
      logger.error(
        { membershipId, contractPlanId },
        "Contract plan not found (required when membership exists)"
      );
      throw new ValidationError(
        "Se requiere un plan de contrato cuando hay una membresía seleccionada"
      );
    }

    // Calcular descuentos
    const membershipDiscount = Number(membership.price) * (membership.discount / 100);
    const contractDiscount = contractPlan ? subtotal * (contractPlan.discount / 100) : 0;
    const codeDiscount = await this.calculateCodeDiscount(discountCodeId, subtotal);

    const totalDiscount = membershipDiscount + contractDiscount + codeDiscount;
    const finalTotal = subtotal - contractDiscount - codeDiscount;

    // Calcular impuestos
    const membershipPrice = Number(membership.price);
    const membershipWithDiscount = membershipPrice - membershipDiscount;
    const totalBaseImpuesto = membershipWithDiscount + finalTotal;
    const taxes = totalBaseImpuesto * TAX_RATE;
    const subtotalWithTaxes = totalBaseImpuesto + taxes;
    const grandTotal = subtotalWithTaxes;

    return {
      subtotal,
      subtotalProducts: productSubtotal,
      subtotalServices: serviceSubtotal,
      membershipPrice,
      membershipDiscount,
      contractDiscount,
      totalDiscount,
      finalTotal,
      totalBaseImpuesto,
      taxes,
      subtotalWithTaxes,
      grandTotal,
    };
  }

  /**
   * Resuelve el ID del plan de contrato (maneja IDs hardcodeados del frontend)
   */
  private async resolveContractPlan(contractPlanId?: string | null) {
    if (!contractPlanId) return null;

    // Intentar buscar por ID primero
    let contractPlan = await prisma.contractPlan.findUnique({
      where: { id: contractPlanId },
    });

    // Si no se encuentra y el ID parece ser hardcodeado, buscar por duración
    if (!contractPlan && contractPlanId.startsWith("plan-")) {
      const durationMap: Record<string, number> = {
        "plan-1": 3,
        "plan-2": 6,
        "plan-3": 12,
        "plan-4": 24,
      };

      const duration = durationMap[contractPlanId];
      if (duration) {
        contractPlan = await prisma.contractPlan.findFirst({
          where: {
            duration: duration,
            isActive: true,
          },
        });
      }
    }

    return contractPlan;
  }

  /**
   * Calcula descuento por código promocional
   */
  private async calculateCodeDiscount(
    discountCodeId?: string,
    subtotal?: number
  ): Promise<number> {
    if (!discountCodeId || !subtotal) return 0;

    const discountCode = await prisma.discountCode.findUnique({
      where: { id: discountCodeId },
    });

    if (
      !discountCode ||
      !discountCode.isActive ||
      discountCode.validFrom > new Date() ||
      discountCode.validUntil < new Date()
    ) {
      return 0;
    }

    if (discountCode.discountType === "PERCENTAGE") {
      return subtotal * (Number(discountCode.discountValue) / 100);
    }

    return Number(discountCode.discountValue);
  }

  /**
   * Resuelve el ID real del plan de contrato
   */
  async resolveContractPlanId(contractPlanId?: string | null): Promise<string | null> {
    if (!contractPlanId) return null;

    if (!contractPlanId.startsWith("plan-")) {
      return contractPlanId;
    }

    const durationMap: Record<string, number> = {
      "plan-1": 3,
      "plan-2": 6,
      "plan-3": 12,
      "plan-4": 24,
    };

    const duration = durationMap[contractPlanId];
    if (duration) {
      const realPlan = await prisma.contractPlan.findFirst({
        where: {
          duration: duration,
          isActive: true,
        },
      });

      if (realPlan) {
        logger.debug(
          { originalId: contractPlanId, realId: realPlan.id, duration },
          "Contract plan ID resolved"
        );
        return realPlan.id;
      }
    }

    return contractPlanId;
  }
}

// Instancia singleton
export const pricingService = new PricingService();
