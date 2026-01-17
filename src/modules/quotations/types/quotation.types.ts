/**
 * Tipos del módulo de Cotizaciones
 *
 * Define todas las interfaces y tipos relacionados con cotizaciones.
 */

import { QuotationStatus, Prisma } from "@prisma/client";

// Tipo para valores decimales de Prisma
type DecimalOrNumber = Prisma.Decimal | number;

// ============================================================================
// Entidades de Dominio
// ============================================================================

export interface QuotationProduct {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface QuotationService {
  serviceId: string;
  quantity: number;
  unitPrice: number;
}

// ============================================================================
// DTOs de Entrada
// ============================================================================

export interface CreateQuotationDTO {
  userId: string | null;
  membershipId?: string | null;
  contractPlanId?: string | null;
  products: QuotationProduct[];
  services?: QuotationService[];
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientCompany?: string;
  discountCodeId?: string;
  temporaryEmail?: string | null;
  temporaryPhone?: string | null;
}

export interface UpdateQuotationDTO {
  status?: QuotationStatus;
  dismissalReason?: string;
  discountCodeId?: string;
}

// ============================================================================
// Filtros y Paginación
// ============================================================================

export interface QuotationFilters {
  userId?: string;
  status?: QuotationStatus;
  membershipId?: string;
  contractPlanId?: string;
  advisorId?: string;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
  cursor?: string;
}

export interface QuotationListResponse {
  quotations: QuotationWithRelations[];
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  cursor?: string | null;
  hasMore?: boolean;
}

// ============================================================================
// Cálculo de Precios
// ============================================================================

export interface QuotationPricing {
  subtotal: number;
  subtotalProducts: number;
  subtotalServices: number;
  membershipPrice: number;
  membershipDiscount: number;
  contractDiscount: number;
  totalDiscount: number;
  finalTotal: number;
  totalBaseImpuesto: number;
  taxes: number;
  subtotalWithTaxes: number;
  grandTotal: number;
}

// ============================================================================
// Relaciones
// ============================================================================

export interface QuotationUser {
  id: string;
  name: string;
  customId: string;
  email: string;
}

export interface QuotationMembership {
  id: string;
  name: string;
  price: DecimalOrNumber;
  discount: number;
}

export interface QuotationContractPlan {
  id: string;
  name: string;
  duration: number;
  discount: number;
}

export interface QuotationDiscountCode {
  id: string;
  code: string;
  discountType: string;
  discountValue: DecimalOrNumber;
}

export interface QuotationItem {
  id: string;
  quantity: number;
  unitPrice: DecimalOrNumber;
  totalPrice: DecimalOrNumber;
  product: {
    id: string;
    name: string;
    basePrice: DecimalOrNumber | null;
    imageThumbnail?: string | null;
  };
}

export interface QuotationServiceItem {
  id: string;
  quantity: number;
  unitPrice: DecimalOrNumber;
  totalPrice: DecimalOrNumber;
  service: {
    id: string;
    name: string;
    price: DecimalOrNumber;
  };
}

export interface QuotationAdvisor {
  id: string;
  advisorId: string;
  advisor: {
    id: string;
    advisorType: string;
    user: {
      id: string;
      name: string;
      customId: string;
    };
  };
}

export interface QuotationWithRelations {
  id: string;
  consecutiveNumber: string;
  status: QuotationStatus;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientCompany?: string | null;
  subtotal: DecimalOrNumber;
  subtotalProducts: DecimalOrNumber;
  subtotalServices: DecimalOrNumber;
  membershipPrice: DecimalOrNumber;
  membershipDiscount: DecimalOrNumber;
  contractDiscount: DecimalOrNumber;
  totalDiscount: DecimalOrNumber;
  finalTotal: DecimalOrNumber;
  totalBaseImpuesto: DecimalOrNumber;
  taxAmount: DecimalOrNumber;
  grandTotal: DecimalOrNumber;
  validity: Date;
  createdAt: Date;
  updatedAt: Date;
  user?: QuotationUser | null;
  membership?: QuotationMembership | null;
  contractPlan?: QuotationContractPlan | null;
  discountCode?: QuotationDiscountCode | null;
  quotationItems?: QuotationItem[];
  quotationServiceItems?: QuotationServiceItem[];
  advisorQuotations?: QuotationAdvisor[];
}

// ============================================================================
// Estadísticas
// ============================================================================

export interface QuotationStats {
  totalQuotations: number;
  quotationsByStatus: Record<string, number>;
  quotationsByMonth: Array<{
    createdAt: Date;
    _count: { createdAt: number };
    _sum: { finalTotal: DecimalOrNumber | null };
  }>;
  totalValue: number;
  averageValue: number;
}

// ============================================================================
// Resultados de Operaciones
// ============================================================================

export interface QuotationOperationResult {
  success: boolean;
  quotation?: QuotationWithRelations;
  error?: string;
}
