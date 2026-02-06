/**
 * Tipos e interfaces para el módulo de Tenants
 */

import type { BaseEntity } from "@/shared/types";

/**
 * Plan del tenant
 */
export type TenantPlan = "BASIC" | "PRO" | "ENTERPRISE";

/**
 * Estado del tenant
 */
export type TenantStatus = "PENDING" | "ACTIVE" | "SUSPENDED" | "CANCELLED";

/**
 * Tipo de aplicación del tenant
 * Determina qué dashboard y schema de BD usar
 */
export type AppType = "gestion-adm" | "reservas" | "pos" | string;

/**
 * Modelo de Tenant
 */
export interface Tenant extends BaseEntity {
  // Relaciones
  userId: string;
  quotationId?: string | null;
  orderId?: string | null;
  productId?: string | null;

  // Tipo de aplicación
  appType: AppType;
  appTypeConfigId?: string | null;

  // Información de la empresa
  name: string;
  slug: string;
  nit?: string | null;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  logoUrl?: string | null;

  // Configuración del Branch
  branchName: string;
  branchId?: string | null;
  connectionUrl?: string | null;
  schemaPath?: string | null;

  // Plan y límites
  plan: TenantPlan;
  maxUsers: number;
  maxOrdenes: number;

  // Estado
  status: TenantStatus;

  // Fechas adicionales
  activatedAt?: Date | null;
  expiresAt?: Date | null;
  lastAccessAt?: Date | null;
}

/**
 * DTO para crear un tenant
 */
export interface CreateTenantDTO {
  userId: string;
  quotationId?: string;
  orderId?: string;
  productId?: string;
  appType?: AppType;
  appTypeConfigId?: string;
  name: string;
  email: string;
  nit?: string;
  phone?: string;
  address?: string;
  city?: string;
  plan?: TenantPlan;
  schemaPath?: string;
}

/**
 * DTO para actualizar un tenant
 */
export interface UpdateTenantDTO {
  name?: string;
  email?: string;
  nit?: string;
  phone?: string;
  address?: string;
  city?: string;
  logoUrl?: string;
  plan?: TenantPlan;
  maxUsers?: number;
  maxOrdenes?: number;
  status?: TenantStatus;
  expiresAt?: Date;
}

/**
 * Respuesta del aprovisionamiento
 */
export interface ProvisionResult {
  success: boolean;
  tenant: Tenant;
  branchId: string;
  branchName: string;
  connectionUrl: string;
  adminCredentials?: {
    email: string;
    temporaryPassword: string;
  };
}

/**
 * Métricas de un tenant
 */
export interface TenantMetrics {
  tenantId: string;
  totalUsers: number;
  activeUsers: number;
  totalOrdenes: number;
  ordenesThisMonth: number;
  completedOrdenes: number;
  lastActivity: Date | null;
  storageUsedMB: number;
}

/**
 * Filtros para listar tenants
 */
export interface TenantFilters {
  status?: TenantStatus;
  plan?: TenantPlan;
  appType?: AppType;
  search?: string;
  page?: number;
  limit?: number;
}

/**
 * Respuesta de la API de Neon al crear branch
 */
export interface NeonBranchResponse {
  branchId: string;
  branchName: string;
  connectionUrl: string;
  createdAt: string;
}
