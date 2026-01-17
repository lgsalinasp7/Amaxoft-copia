/**
 * Exportaciones del repositorio de Cotizaciones
 */

import { prisma } from "@/lib/prisma";
import { QuotationRepository } from "./quotation.repository";

export { QuotationRepository } from "./quotation.repository";
export type { CreateQuotationRepoDTO, UpdateQuotationRepoDTO } from "./quotation.repository";

// Instancia singleton del repositorio
export const quotationRepository = new QuotationRepository(prisma);
