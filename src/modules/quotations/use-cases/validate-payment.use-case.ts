/**
 * Use Case: Validar Pago de Cotización
 *
 * Orquesta la validación de un pago para una cotización:
 * - Verificación de permisos
 * - Validación de estado de cotización
 * - Actualización de estado
 * - Registro de historial
 */

import { QuotationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { quotationService } from "../services/quotation.service";
import { quotationRepository } from "../repository";
import type { QuotationWithRelations } from "../types";

export interface ValidatePaymentInput {
  quotationId: string;
  validatorId: string;
  validatorRole: string;
}

export interface ValidatePaymentOutput {
  success: boolean;
  quotation?: QuotationWithRelations;
  error?: string;
}

// Roles autorizados para validar pagos
const AUTHORIZED_ROLES = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];

export class ValidatePaymentUseCase {
  /**
   * Ejecuta el caso de uso
   */
  async execute(input: ValidatePaymentInput): Promise<ValidatePaymentOutput> {
    try {
      logger.debug(
        {
          quotationId: input.quotationId,
          validatorId: input.validatorId,
        },
        "ValidatePaymentUseCase: Starting execution"
      );

      // 1. Verificar permisos
      if (!AUTHORIZED_ROLES.includes(input.validatorRole)) {
        return {
          success: false,
          error: "No tienes permisos para validar pagos",
        };
      }

      // 2. Obtener cotización
      const quotation = await quotationService.getQuotationById(input.quotationId);

      if (!quotation) {
        return {
          success: false,
          error: "Cotización no encontrada",
        };
      }

      // 3. Validar estado actual
      const validStates: QuotationStatus[] = ["AUTHORIZED", "PENDING_AUTHORIZATION"];
      if (!validStates.includes(quotation.status)) {
        return {
          success: false,
          error: `La cotización no puede ser marcada como pagada desde el estado ${quotation.status}`,
        };
      }

      // 4. Marcar como pagada
      const updatedQuotation = await quotationService.markAsPaid(
        input.quotationId,
        input.validatorId
      );

      logger.info(
        {
          quotationId: input.quotationId,
          validatorId: input.validatorId,
          previousStatus: quotation.status,
          newStatus: "PAID",
        },
        "ValidatePaymentUseCase: Payment validated successfully"
      );

      return {
        success: true,
        quotation: updatedQuotation,
      };
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "ValidatePaymentUseCase: Error validating payment"
      );

      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al validar el pago",
      };
    }
  }
}

// Instancia singleton
export const validatePaymentUseCase = new ValidatePaymentUseCase();
