/**
 * Tipos del módulo de Membresías
 *
 * Define todas las interfaces y tipos relacionados con membresías.
 */

import { MembershipStatus, Prisma } from "@prisma/client";

// Tipo para valores decimales de Prisma
type DecimalOrNumber = Prisma.Decimal | number;

// ============================================================================
// DTOs de Entrada
// ============================================================================

export interface AcquireMembershipDTO {
  userId: string;
  membershipId: string;
  authorizedBy?: string;
  changeReason?: string;
}

// ============================================================================
// Entidades
// ============================================================================

export interface Membership {
  id: string;
  name: string;
  description?: string | null;
  price: DecimalOrNumber;
  discount: number;
  popular: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  imageThumbnail?: string | null;
  modalBenefits?: string | null;
  modalDescription?: string | null;
  modalImage?: string | null;
  order?: number | null;
}

export interface MembershipHistory {
  id: string;
  userId: string;
  membershipId: string;
  startDate: Date;
  endDate?: Date | null;
  price: DecimalOrNumber;
  status: MembershipStatus;
  changeReason?: string | null;
  authorizedBy?: string | null;
  authorizedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MembershipHistoryWithRelations extends MembershipHistory {
  membership: Membership;
  user?: {
    email: string;
    name: string | null;
  };
  authorizer?: {
    name: string | null;
    email: string;
  } | null;
}

export interface MembershipWithStats extends Membership {
  currentUsers?: number;
  history?: MembershipHistory[];
}

// ============================================================================
// Resultados de Operaciones
// ============================================================================

export interface AcquireMembershipResult {
  success: boolean;
  membershipHistory?: MembershipHistoryWithRelations;
  error?: string;
}

// ============================================================================
// Filtros
// ============================================================================

export interface MembershipFilters {
  includeInactive?: boolean;
}
