/**
 * Tipos del módulo de Usuarios
 *
 * Define todas las interfaces y tipos relacionados con usuarios.
 */

import {
  UserRole,
  UserType,
  DocumentType,
  TaxRegime,
  CompanyTaxRegime,
  Prisma,
} from "@prisma/client";

// Tipo para valores decimales de Prisma
type DecimalOrNumber = Prisma.Decimal | number;

// ============================================================================
// DTOs de Entrada
// ============================================================================

export interface CreateUserDTO {
  email: string;
  name?: string;
  password?: string;
  role: UserRole;
  userType: UserType;
  fullName?: string;
  documentType?: DocumentType;
  documentNumber?: string;
  taxRegime?: TaxRegime;
  rutNumber?: string;
  companyName?: string;
  nit?: string;
  companyTaxRegime?: CompanyTaxRegime;
  legalRepresentativeName?: string;
  legalRepresentativeDocument?: string;
  phone: string;
  address: string;
  city: string;
  department: string;
  profilePhoto?: string;
  // Consentimientos legales (Ley 1581/2012)
  acceptedDataPolicy?: boolean;
  acceptedTerms?: boolean;
  acceptedMarketing?: boolean;
  dataConsentDate?: Date;
  termsConsentDate?: Date;
}

export interface UpdateUserDTO {
  name?: string;
  profilePhoto?: string;
  companyName?: string;
  isActive?: boolean;
  profile?: {
    phone?: string;
    address?: string;
    city?: string;
    department?: string;
    fullName?: string;
    companyName?: string;
  };
}

// ============================================================================
// Filtros y Paginación
// ============================================================================

export interface UserFilters {
  role?: UserRole;
  isActive?: boolean;
  city?: string;
  department?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UserListResponse {
  users: UserWithRelations[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ============================================================================
// Relaciones
// ============================================================================

export interface UserProfile {
  id: string;
  userId: string;
  userType: UserType;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  department?: string | null;
  fullName?: string | null;
  documentType?: DocumentType | null;
  documentNumber?: string | null;
  taxRegime?: TaxRegime | null;
  rutNumber?: string | null;
  companyName?: string | null;
  nit?: string | null;
  companyTaxRegime?: CompanyTaxRegime | null;
  legalRepresentativeName?: string | null;
  legalRepresentativeDocument?: string | null;
  cityLegacy?: string | null;
  departmentLegacy?: string | null;
}

export interface UserAdvisor {
  id: string;
  userId: string;
  advisorType: string;
  commissionRate: DecimalOrNumber;
  performanceScore: DecimalOrNumber;
  isActive: boolean;
}

export interface UserWithRelations {
  id: string;
  email: string;
  password?: string | null;
  name?: string | null;
  customId: string;
  role: UserRole;
  emailVerified?: Date | null;
  image?: string | null;
  googleId?: string | null;
  profilePhoto?: string | null;
  companyName?: string | null;
  isActive: boolean;
  hasCompletedPurchase?: boolean;
  purchaseDate?: Date | null;
  membershipId?: string | null;
  acceptedDataPolicy: boolean;
  acceptedTerms: boolean;
  acceptedMarketing: boolean;
  dataConsentDate?: Date | null;
  termsConsentDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  profile?: UserProfile | null;
  advisor?: UserAdvisor | null;
  currentMembershipId?: string | null;
}

// ============================================================================
// Estadísticas
// ============================================================================

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  usersByRole: Record<string, number>;
  recentUsers: Array<{
    id: string;
    name: string | null;
    email: string;
    role: UserRole;
    customId: string;
    createdAt: Date;
    city?: string | null;
    department?: string | null;
  }>;
}

// ============================================================================
// Membresías
// ============================================================================

export interface MembershipHistoryEntry {
  id: string;
  userId: string;
  membershipId: string;
  startDate: Date;
  endDate?: Date | null;
  price: DecimalOrNumber;
  status: string;
  changeReason?: string | null;
  authorizedBy?: string | null;
  authorizedAt?: Date | null;
  membership?: {
    id: string;
    name: string;
  };
  authorizer?: {
    id: string;
    name: string;
    customId: string;
  } | null;
}

export interface MembershipChangeRequest {
  userId: string;
  newMembershipId: string;
  reason: string;
  requestedBy: string;
}
