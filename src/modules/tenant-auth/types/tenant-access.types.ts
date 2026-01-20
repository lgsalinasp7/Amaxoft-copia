/**
 * Tipos para TenantUserAccess
 *
 * Define DTOs, filtros y tipos de respuesta para el control de acceso a tenants.
 */

/**
 * DTO para crear acceso a tenant
 */
export interface CreateTenantAccessDTO {
  userId: string;
  tenantId: string;
  rolTenant?: string;
  appRoleId?: string | null; // ID del rol dinámico
  invitedBy?: string;
  mustChangePassword?: boolean;
}

/**
 * DTO para actualizar acceso
 */
export interface UpdateTenantAccessDTO {
  rolTenant?: string;
  appRoleId?: string | null; // ID del rol dinámico
  isActive?: boolean;
  mustChangePassword?: boolean;
}

/**
 * Filtros para listar accesos
 */
export interface TenantAccessFilters {
  userId?: string;
  tenantId?: string;
  isActive?: boolean;
  rolTenant?: string;
  search?: string;
  page?: number;
  limit?: number;
}

/**
 * Selección de campos de User para accesos
 */
export interface UserForAccess {
  id: string;
  email: string;
  name: string | null;
  customId: string;
}

/**
 * Selección de campos de Tenant para accesos
 */
export interface TenantForAccess {
  id: string;
  slug: string;
  name: string;
  appType: string;
  status: string;
}

/**
 * Acceso con relaciones incluidas
 */
export interface TenantAccessWithRelations {
  id: string;
  userId: string;
  tenantId: string;
  rolTenant: string;
  appRoleId: string | null; // ID del rol dinámico
  appRole?: {
    id: string;
    name: string;
    displayName: string;
    level: number;
  } | null;
  mustChangePassword: boolean;
  passwordChangedAt: Date | null;
  isActive: boolean;
  lastAccessAt: Date | null;
  invitedBy: string | null;
  invitedAt: Date;
  acceptedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  user: UserForAccess;
  tenant: TenantForAccess;
}

/**
 * Respuesta de lista de accesos para el usuario
 */
export interface UserTenantAccessesResponse {
  accesses: TenantAccessWithRelations[];
  total: number;
}

/**
 * Respuesta al verificar acceso
 */
export interface AccessCheckResult {
  hasAccess: boolean;
  access?: {
    rolTenant: string;
    mustChangePassword: boolean;
    tenantSlug: string;
    appType: string;
  };
  reason?: string;
  tenantStatus?: string;
}

/**
 * Roles disponibles por tipo de aplicación
 */
export const TENANT_ROLES_BY_APP: Record<string, string[]> = {
  "adm-reservas": ["ADMIN", "GERENTE", "HOSTESS", "COLABORADOR", "VISUALIZADOR"],
  "gestion-adm": ["ADMIN", "SUPERVISOR", "COLABORADOR", "VISUALIZADOR"],
  pos: ["ADMIN", "GERENTE", "CAJERO", "MESERO", "VISUALIZADOR"],
};

/**
 * Rol por defecto para cada tipo de aplicación
 */
export const DEFAULT_ROLE_BY_APP: Record<string, string> = {
  "adm-reservas": "COLABORADOR",
  "gestion-adm": "COLABORADOR",
  pos: "CAJERO",
};
