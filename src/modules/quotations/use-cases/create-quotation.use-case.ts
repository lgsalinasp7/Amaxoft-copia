/**
 * Use Case: Crear Cotización
 *
 * Orquesta la creación de una nueva cotización incluyendo:
 * - Validación de datos de entrada
 * - Cálculo de precios
 * - Creación en base de datos
 * - Registro en historial
 */

import { QuotationStatus } from "@prisma/client";
import { logger } from "@/lib/logger";
import { quotationService } from "../services/quotation.service";
import { pricingService } from "../services/pricing.service";
import type { CreateQuotationDTO, QuotationWithRelations, QuotationPricing } from "../types";

export interface CreateQuotationInput {
  userId: string | null;
  membershipId?: string | null;
  contractPlanId?: string | null;
  products: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
  }>;
  services?: Array<{
    serviceId: string;
    quantity: number;
    unitPrice: number;
  }>;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientCompany?: string;
  discountCodeId?: string;
  temporaryEmail?: string | null;
  temporaryPhone?: string | null;
}

export interface CreateQuotationOutput {
  success: boolean;
  quotation?: QuotationWithRelations;
  pricing?: QuotationPricing;
  error?: string;
}

export class CreateQuotationUseCase {
  /**
   * Ejecuta el caso de uso
   */
  async execute(input: CreateQuotationInput): Promise<CreateQuotationOutput> {
    try {
      logger.debug(
        {
          userId: input.userId,
          membershipId: input.membershipId,
          productsCount: input.products.length,
          servicesCount: input.services?.length || 0,
        },
        "CreateQuotationUseCase: Starting execution"
      );

      // 1. Validar datos de entrada
      const validationError = this.validateInput(input);
      if (validationError) {
        return { success: false, error: validationError };
      }

      // 2. Calcular precios
      const pricing = await pricingService.calculatePricing(
        input.products,
        input.membershipId,
        input.contractPlanId,
        input.discountCodeId,
        input.services
      );

      // 3. Crear cotización
      const quotation = await quotationService.createQuotation(input as CreateQuotationDTO);

      logger.info(
        {
          quotationId: quotation.id,
          consecutiveNumber: quotation.consecutiveNumber,
          grandTotal: pricing.grandTotal,
        },
        "CreateQuotationUseCase: Quotation created successfully"
      );

      return {
        success: true,
        quotation,
        pricing,
      };
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "CreateQuotationUseCase: Error creating quotation"
      );

      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al crear la cotización",
      };
    }
  }

  /**
   * Valida los datos de entrada
   */
  private validateInput(input: CreateQuotationInput): string | null {
    // Validar cliente
    if (!input.clientName || input.clientName.trim().length < 2) {
      return "El nombre del cliente es requerido";
    }

    if (!input.clientEmail || !this.isValidEmail(input.clientEmail)) {
      return "El email del cliente es inválido";
    }

    if (!input.clientPhone || input.clientPhone.trim().length < 7) {
      return "El teléfono del cliente es requerido";
    }

    // Validar productos/servicios según flujo
    if (!input.membershipId) {
      // Flujo sin membresía: requiere al menos un producto/servicio
      const hasProducts = input.products && input.products.length > 0;
      const hasServices = input.services && input.services.length > 0;

      if (!hasProducts && !hasServices) {
        return "Se requiere al menos un producto o servicio cuando no hay membresía";
      }
    } else {
      // Flujo con membresía: requiere plan de contrato
      if (!input.contractPlanId) {
        return "Se requiere un plan de contrato cuando hay membresía";
      }
    }

    // Validar productos
    for (const product of input.products) {
      if (!product.productId) {
        return "Todos los productos deben tener un ID válido";
      }
      if (product.quantity < 1) {
        return "La cantidad de productos debe ser al menos 1";
      }
      if (product.unitPrice < 0) {
        return "El precio de productos no puede ser negativo";
      }
    }

    // Validar servicios si existen
    if (input.services) {
      for (const service of input.services) {
        if (!service.serviceId) {
          return "Todos los servicios deben tener un ID válido";
        }
        if (service.quantity < 1) {
          return "La cantidad de servicios debe ser al menos 1";
        }
        if (service.unitPrice < 0) {
          return "El precio de servicios no puede ser negativo";
        }
      }
    }

    return null;
  }

  /**
   * Valida formato de email
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

// Instancia singleton
export const createQuotationUseCase = new CreateQuotationUseCase();
