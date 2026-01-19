/**
 * Tipos para sesiones de tenant
 *
 * Define el payload del JWT de sesión de tenant y tipos relacionados.
 */

/**
 * Payload del JWT de sesión de tenant
 */
export interface TenantSessionPayload {
  // Usuario de Amaxoft
  userId: string;

  // Contexto del tenant
  tenantId: string;
  tenantSlug: string;
  appType: string;

  // Rol
  rolTenant: string;

  // Control de tokens
  tokenVersion: number;

  // Impersonación (opcional)
  isImpersonation: boolean;
  impersonatorId?: string;
}

/**
 * Datos para crear sesión de tenant
 */
export interface CreateTenantSessionDTO {
  userId: string;
  tenantId: string;
  isImpersonation?: boolean;
  impersonatorId?: string;
}

/**
 * Resultado de crear sesión
 */
export interface TenantSessionResult {
  success: boolean;
  token?: string;
  session?: TenantSessionPayload & {
    mustChangePassword: boolean;
    tenantName: string;
  };
  error?: string;
}

/**
 * Datos para impersonación
 */
export interface ImpersonationData {
  userId: string;
  email: string;
  name: string;
}

/**
 * Resultado de verificar sesión
 */
export interface SessionVerificationResult {
  valid: boolean;
  payload?: TenantSessionPayload;
  reason?: "INVALID_TOKEN" | "EXPIRED" | "REVOKED";
}

/**
 * Permisos disponibles por tipo de app
 */
export const PERMISSIONS_BY_APP: Record<string, Record<string, string>> = {
  "adm-reservas": {
    "dashboard.view": "Ver dashboard",
    "reservas.view": "Ver calendario",
    "reservas.create": "Crear reservas",
    "reservas.edit": "Editar reservas",
    "reservas.cancel": "Cancelar reservas",
    "calculator.use": "Usar calculadora",
    "reports.view": "Ver reportes",
    "staff.view": "Ver equipo",
    "staff.manage": "Gestionar equipo",
    "config.view": "Ver configuración",
    "config.edit": "Editar configuración",
    "users.view": "Ver usuarios",
    "users.invite": "Invitar usuarios",
    "users.manage": "Gestionar usuarios",
  },
  "gestion-adm": {
    "dashboard.view": "Ver dashboard",
    "proyectos.view": "Ver proyectos",
    "proyectos.create": "Crear proyectos",
    "proyectos.edit": "Editar proyectos",
    "ordenes.view": "Ver órdenes",
    "ordenes.create": "Crear órdenes",
    "ordenes.update": "Actualizar avance",
    "reports.view": "Ver reportes",
    "config.view": "Ver configuración",
    "config.edit": "Editar configuración",
    "users.view": "Ver usuarios",
    "users.invite": "Invitar usuarios",
    "users.manage": "Gestionar usuarios",
  },
  pos: {
    "dashboard.view": "Ver dashboard",
    "ventas.view": "Ver ventas",
    "ventas.create": "Crear ventas",
    "caja.view": "Ver caja",
    "caja.open": "Abrir caja",
    "caja.close": "Cerrar caja",
    "reports.view": "Ver reportes",
    "config.view": "Ver configuración",
    "config.edit": "Editar configuración",
    "users.view": "Ver usuarios",
    "users.invite": "Invitar usuarios",
    "users.manage": "Gestionar usuarios",
  },
};

/**
 * Mapeo rol -> permisos por tipo de app
 */
export const ROLE_PERMISSIONS: Record<string, Record<string, string[]>> = {
  "adm-reservas": {
    ADMIN: ["*"],
    GERENTE: [
      "dashboard.view",
      "reservas.*",
      "calculator.use",
      "reports.view",
      "staff.*",
      "config.view",
      "users.view",
      "users.invite",
    ],
    HOSTESS: [
      "dashboard.view",
      "reservas.view",
      "reservas.create",
      "reservas.edit",
      "staff.view",
    ],
    COLABORADOR: ["dashboard.view", "reservas.view"],
    VISUALIZADOR: ["dashboard.view", "reservas.view", "reports.view"],
  },
  "gestion-adm": {
    ADMIN: ["*"],
    SUPERVISOR: [
      "dashboard.view",
      "proyectos.*",
      "ordenes.*",
      "reports.view",
      "config.view",
      "users.view",
    ],
    COLABORADOR: [
      "dashboard.view",
      "proyectos.view",
      "ordenes.view",
      "ordenes.update",
    ],
    VISUALIZADOR: [
      "dashboard.view",
      "proyectos.view",
      "ordenes.view",
      "reports.view",
    ],
  },
  pos: {
    ADMIN: ["*"],
    GERENTE: [
      "dashboard.view",
      "ventas.*",
      "caja.*",
      "reports.*",
      "config.view",
      "users.view",
      "users.invite",
    ],
    CAJERO: ["dashboard.view", "ventas.create", "caja.view"],
    MESERO: ["dashboard.view", "ventas.create"],
    VISUALIZADOR: ["dashboard.view", "reports.view"],
  },
};
