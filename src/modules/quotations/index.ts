/**
 * Módulo de Cotizaciones
 *
 * Gestión de cotizaciones del sistema Amaxoft.
 * Incluye cálculo de precios, estados y flujos de aprobación.
 */

// Tipos
export * from "./types";

// Repository
export { QuotationRepository, quotationRepository } from "./repository";
export type { CreateQuotationRepoDTO, UpdateQuotationRepoDTO } from "./repository";

// Services
export { QuotationService, quotationService, PricingService, pricingService } from "./services";

// Use Cases
export * from "./use-cases";
