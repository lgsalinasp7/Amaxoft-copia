/**
 * Use Case: Verificar Comprobante de Pago
 *
 * Orquesta la verificación de un comprobante de pago:
 * - Verificación de permisos
 * - Validación del comprobante
 * - Actualización de estado
 * - Notificación al cliente
 */

import { logger } from "@/lib/logger";
import { paymentService } from "../services/payment.service";
import type { PaymentWithRelations } from "../types";

export interface VerifyPaymentProofInput {
  proofId: string;
  verifiedBy: string;
  verifierRole: string;
  isVerified: boolean;
  rejectionReason?: string;
}

export interface VerifyPaymentProofOutput {
  success: boolean;
  payment?: PaymentWithRelations;
  error?: string;
}

// Roles autorizados para verificar comprobantes
const AUTHORIZED_ROLES = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];

export class VerifyPaymentProofUseCase {
  /**
   * Ejecuta el caso de uso
   */
  async execute(input: VerifyPaymentProofInput): Promise<VerifyPaymentProofOutput> {
    try {
      logger.debug(
        {
          proofId: input.proofId,
          verifiedBy: input.verifiedBy,
          isVerified: input.isVerified,
        },
        "VerifyPaymentProofUseCase: Starting execution"
      );

      // 1. Verificar permisos
      if (!AUTHORIZED_ROLES.includes(input.verifierRole)) {
        return {
          success: false,
          error: "No tienes permisos para verificar comprobantes de pago",
        };
      }

      // 2. Validar datos de entrada
      const validationError = this.validateInput(input);
      if (validationError) {
        return { success: false, error: validationError };
      }

      // 3. Verificar comprobante
      const proof = await paymentService.verifyPaymentProof(
        input.proofId,
        input.verifiedBy,
        input.isVerified,
        input.rejectionReason
      );

      // 4. Obtener pago actualizado
      const payment = await paymentService.getPaymentById(proof.paymentId);

      logger.info(
        {
          proofId: input.proofId,
          verifiedBy: input.verifiedBy,
          isVerified: input.isVerified,
        },
        "VerifyPaymentProofUseCase: Proof verified successfully"
      );

      return {
        success: true,
        payment: payment || undefined,
      };
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "VerifyPaymentProofUseCase: Error verifying payment proof"
      );

      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al verificar el comprobante",
      };
    }
  }

  /**
   * Valida los datos de entrada
   */
  private validateInput(input: VerifyPaymentProofInput): string | null {
    if (!input.proofId) {
      return "El ID del comprobante es requerido";
    }

    if (!input.verifiedBy) {
      return "El verificador es requerido";
    }

    if (!input.isVerified && !input.rejectionReason) {
      return "Debe proporcionar una razón de rechazo";
    }

    return null;
  }
}

// Instancia singleton
export const verifyPaymentProofUseCase = new VerifyPaymentProofUseCase();
