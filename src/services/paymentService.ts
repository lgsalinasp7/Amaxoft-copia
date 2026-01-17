/**
 * @deprecated Este archivo se mantiene por compatibilidad.
 * Usar: import { paymentService } from "@/modules/payments";
 *
 * Este archivo re-exporta desde el módulo de pagos.
 */

// Re-exportar todo desde el módulo de pagos
export { paymentService, PaymentService } from "@/modules/payments";

// Re-exportar tipos para compatibilidad
export type {
  CreatePaymentDTO as CreatePaymentData,
  ProcessPaymentDTO as ProcessPaymentData,
  UpdatePaymentDTO as UpdatePaymentData,
  PaymentFilters,
  PaymentListResponse,
} from "@/modules/payments";
