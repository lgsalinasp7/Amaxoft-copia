/**
 * Use Case: Procesar Pago
 *
 * Orquesta el procesamiento de un pago:
 * - Validación de datos
 * - Procesamiento con proveedor (MercadoPago)
 * - Actualización de estado
 * - Notificaciones
 */

import { logger } from "@/lib/logger";
import { paymentService } from "../services/payment.service";
import type { ProcessPaymentDTO, PaymentWithRelations } from "../types";

export interface ProcessPaymentInput {
  paymentId: string;
  paymentMethodId: string;
  payerData: {
    email: string;
    first_name?: string;
    last_name?: string;
    identification: {
      type: string;
      number: string;
    };
  };
}

export interface ProcessPaymentOutput {
  success: boolean;
  payment?: PaymentWithRelations;
  redirectUrl?: string;
  error?: string;
}

export class ProcessPaymentUseCase {
  /**
   * Ejecuta el caso de uso
   */
  async execute(input: ProcessPaymentInput): Promise<ProcessPaymentOutput> {
    try {
      logger.debug(
        {
          paymentId: input.paymentId,
          paymentMethodId: input.paymentMethodId,
        },
        "ProcessPaymentUseCase: Starting execution"
      );

      // 1. Validar datos de entrada
      const validationError = this.validateInput(input);
      if (validationError) {
        return { success: false, error: validationError };
      }

      // 2. Procesar pago
      const payment = await paymentService.processPayment(input as ProcessPaymentDTO);

      // 3. Obtener URL de redirección si aplica
      let redirectUrl: string | undefined;
      const metadata = payment.metadata as Record<string, any>;
      if (metadata?.mercadoPagoResponse?.init_point) {
        redirectUrl = metadata.mercadoPagoResponse.init_point;
      }

      logger.info(
        {
          paymentId: payment.id,
          status: payment.status,
          hasRedirectUrl: !!redirectUrl,
        },
        "ProcessPaymentUseCase: Payment processed successfully"
      );

      return {
        success: true,
        payment,
        redirectUrl,
      };
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "ProcessPaymentUseCase: Error processing payment"
      );

      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al procesar el pago",
      };
    }
  }

  /**
   * Valida los datos de entrada
   */
  private validateInput(input: ProcessPaymentInput): string | null {
    if (!input.paymentId) {
      return "El ID del pago es requerido";
    }

    if (!input.paymentMethodId) {
      return "El método de pago es requerido";
    }

    if (!input.payerData.email) {
      return "El email del pagador es requerido";
    }

    if (!input.payerData.identification?.type || !input.payerData.identification?.number) {
      return "La identificación del pagador es requerida";
    }

    return null;
  }
}

// Instancia singleton
export const processPaymentUseCase = new ProcessPaymentUseCase();
