/**
 * Tipos para TenantInvitation
 *
 * Define DTOs y tipos para el sistema de invitaciones a tenants.
 */

/**
 * Estados de invitación (debe coincidir con enum InvitationStatus de Prisma)
 */
export type InvitationStatus = "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";

/**
 * DTO para crear invitación
 */
export interface CreateInvitationDTO {
  tenantId: string;
  email: string;
  rolTenant?: string;
  appRoleId?: string | null; // ID del rol dinámico
  token: string;
  expiresAt: Date;
  invitedById: string;
}

/**
 * DTO para actualizar invitación
 */
export interface UpdateInvitationDTO {
  status?: InvitationStatus;
  acceptedById?: string;
  acceptedAt?: Date;
}

/**
 * Filtros para listar invitaciones
 */
export interface InvitationFilters {
  tenantId?: string;
  email?: string;
  status?: InvitationStatus;
  search?: string;
  page?: number;
  limit?: number;
}

/**
 * Selección de campos de Tenant para invitaciones
 */
export interface TenantForInvitation {
  id: string;
  slug: string;
  name: string;
  appType: string;
  status?: string;
}

/**
 * Usuario que invitó
 */
export interface InviterInfo {
  id: string;
  email: string;
  name: string | null;
}

/**
 * Invitación con relaciones incluidas
 */
export interface InvitationWithRelations {
  id: string;
  tenantId: string;
  email: string;
  rolTenant: string;
  appRoleId: string | null; // ID del rol dinámico
  token: string;
  status: InvitationStatus;
  expiresAt: Date;
  invitedById: string;
  acceptedById: string | null;
  acceptedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  tenant: TenantForInvitation;
  invitedBy: InviterInfo | null;
  acceptedByUser: InviterInfo | null;
}

/**
 * Respuesta al verificar invitación
 */
export interface InvitationCheckResult {
  valid: boolean;
  invitation?: InvitationWithRelations;
  reason?: string;
}

/**
 * Datos para mostrar en la página de aceptación
 */
export interface InvitationDisplayData {
  id: string;
  email: string;
  rolTenant: string;
  tenantName: string;
  tenantSlug: string;
  appType: string;
  logoUrl: string | null;
  message: string | null;
  expiresAt: Date;
  status: InvitationStatus;
}

/**
 * Resultado de aceptar invitación
 */
export interface AcceptInvitationResult {
  success: boolean;
  tenantSlug?: string;
  tenantName?: string;
  rolTenant?: string;
  error?: string;
}
