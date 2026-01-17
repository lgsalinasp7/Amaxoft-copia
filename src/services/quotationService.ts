/**
 * @deprecated Este archivo se mantiene por compatibilidad.
 * Usar: import { quotationService } from "@/modules/quotations";
 *
 * Este archivo re-exporta desde el módulo de cotizaciones.
 */

// Re-exportar todo desde el módulo de cotizaciones
export {
  quotationService,
  QuotationService,
  pricingService,
  PricingService,
} from "@/modules/quotations";

// Re-exportar tipos para compatibilidad
export type {
  CreateQuotationDTO as CreateQuotationData,
  UpdateQuotationDTO as UpdateQuotationData,
  QuotationFilters,
  QuotationListResponse,
  QuotationPricing,
} from "@/modules/quotations";
