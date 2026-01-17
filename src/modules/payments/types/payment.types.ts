/**
 * Tipos del módulo de Pagos
 *
 * Define todas las interfaces y tipos relacionados con pagos.
 */

import { PaymentStatus, PaymentProvider, PaymentMethod, Prisma } from "@prisma/client";

// Tipo para valores decimales de Prisma
type DecimalOrNumber = Prisma.Decimal | number;

// ============================================================================
// DTOs de Entrada
// ============================================================================

export interface CreatePaymentDTO {
  orderId: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;
  paymentMethod?: PaymentMethod;
  description?: string;
  payerEmail?: string;
  payerIdentification?: {
    type: string;
    number: string;
  };
  payerName?: string;
  metadata?: Record<string, any>;
}

export interface ProcessPaymentDTO {
  paymentId: string;
  paymentMethodId: string;
  payerData: {
    email: string;
    identification: {
      type: string;
      number: string;
    };
    first_name?: string;
    last_name?: string;
  };
}

export interface UpdatePaymentDTO {
  status?: PaymentStatus;
  amount?: number;
  paymentMethod?: PaymentMethod;
  reference?: string;
  notes?: string;
}

export interface PaymentProofDTO {
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
}

// ============================================================================
// Filtros y Paginación
// ============================================================================

export interface PaymentFilters {
  orderId?: string;
  status?: PaymentStatus;
  provider?: PaymentProvider;
  paymentMethod?: PaymentMethod;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
}

export interface PaymentListResponse {
  payments: PaymentWithRelations[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ============================================================================
// Relaciones
// ============================================================================

export interface PaymentUser {
  id: string;
  name: string;
  customId: string;
  email: string;
}

export interface PaymentOrder {
  id: string;
  user?: PaymentUser | null;
}

export interface PaymentProofInfo {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  status: string;
  uploadedAt: Date;
  verifiedAt?: Date | null;
  rejectionReason?: string | null;
  uploader?: {
    name: string;
    customId: string;
  };
  verifier?: {
    name: string;
    customId: string;
  } | null;
}

export interface PaymentWithRelations {
  id: string;
  orderId: string;
  amount: DecimalOrNumber;
  currency: string;
  status: PaymentStatus;
  provider: PaymentProvider;
  transactionId?: string | null;
  metadata?: Record<string, any> | null;
  createdAt: Date;
  updatedAt: Date;
  order?: PaymentOrder | null;
  paymentProofs?: PaymentProofInfo[];
}

// ============================================================================
// MercadoPago
// ============================================================================

export interface MercadoPagoPaymentRequest {
  transaction_amount: number;
  currency_id: string;
  description: string;
  payment_method_id: string;
  payer: {
    email: string;
    identification: {
      type: string;
      number: string;
    };
    first_name?: string;
    last_name?: string;
  };
  external_reference: string;
  additional_info?: {
    items: Array<{
      id: string;
      title: string;
      description: string;
      quantity: number;
      unit_price: number;
    }>;
  };
}

export interface MercadoPagoPreference {
  items: Array<{
    id: string;
    title: string;
    description: string;
    quantity: number;
    unit_price: number;
  }>;
  payer: {
    email: string;
    name?: string;
    surname?: string;
    identification?: {
      type: string;
      number: string;
    };
  };
  external_reference: string;
  notification_url?: string;
}

// ============================================================================
// Estadísticas
// ============================================================================

export interface PaymentStats {
  totalPayments: number;
  paymentsByStatus: Record<string, number>;
  paymentsByProvider: Record<string, number>;
  totalAmount: number;
  averageAmount: number;
  paymentsByMonth: Array<{
    createdAt: Date;
    _count: { createdAt: number };
    _sum: { amount: DecimalOrNumber | null };
  }>;
}

// ============================================================================
// Webhooks
// ============================================================================

export interface WebhookData {
  data: {
    id: string | number;
  };
  type?: string;
  action?: string;
}
