/**
 * Constantes de Autenticación y Autorización
 *
 * Centraliza roles, timeouts y configuraciones de rutas.
 */

/**
 * Roles administrativos que siempre tienen acceso al dashboard
 */
export const ADMIN_ROLES = [
  "ADM1",
  "ADM2",
  "ASIN",
  "ASEX",
  "CEO1",
  "CEO2",
  "CEO3",
  "CEOM",
] as const;

/**
 * Roles de asesores
 */
export const ADVISOR_ROLES = ["ASIN", "ASEX"] as const;

/**
 * Roles ejecutivos
 */
export const EXECUTIVE_ROLES = ["CEO1", "CEO2", "CEO3", "CEOM"] as const;

/**
 * Roles de administradores
 */
export const ADMINISTRATOR_ROLES = ["ADM1", "ADM2"] as const;

/**
 * Rol de usuario estándar
 */
export const STANDARD_USER_ROLE = "USST" as const;

/**
 * Todos los roles del sistema
 */
export const ALL_ROLES = [...ADMIN_ROLES, STANDARD_USER_ROLE] as const;

/**
 * Configuración de JWT
 */
export const JWT_CONFIG = {
  /** Tiempo de expiración del access token (15 minutos) */
  ACCESS_TOKEN_EXPIRY: "15m",
  /** Tiempo de expiración del refresh token (7 días) */
  REFRESH_TOKEN_EXPIRY: "7d",
  /** Tiempo máximo de vida del token (30 días en segundos) */
  MAX_AGE_SECONDS: 30 * 24 * 60 * 60,
  /** Algoritmo de firma */
  ALGORITHM: "HS256" as const,
} as const;

/**
 * Configuración de sesión
 */
export const SESSION_CONFIG = {
  /** Duración de la sesión (24 horas en segundos) */
  DURATION_SECONDS: 24 * 60 * 60,
  /** Tiempo de inactividad antes de cerrar sesión (30 minutos) */
  INACTIVITY_TIMEOUT_MINUTES: 30,
  /** Nombre de la cookie de sesión */
  COOKIE_NAME: "accessToken",
  /** Nombre de la cookie de refresh */
  REFRESH_COOKIE_NAME: "refreshToken",
} as const;

/**
 * Configuración de intentos de login
 */
export const LOGIN_CONFIG = {
  /** Máximo de intentos fallidos */
  MAX_ATTEMPTS: 5,
  /** Tiempo de bloqueo (15 minutos) */
  LOCKOUT_DURATION_MINUTES: 15,
  /** Tiempo para reiniciar el contador de intentos (1 hora) */
  RESET_ATTEMPTS_DURATION_MINUTES: 60,
} as const;

/**
 * Configuración de PIN
 */
export const PIN_CONFIG = {
  /** Longitud del PIN */
  LENGTH: 4,
  /** Intentos máximos */
  MAX_ATTEMPTS: 3,
  /** Tiempo de expiración (24 horas) */
  EXPIRY_HOURS: 24,
} as const;

/**
 * Tipos de roles para TypeScript
 */
export type AdminRole = (typeof ADMIN_ROLES)[number];
export type AdvisorRole = (typeof ADVISOR_ROLES)[number];
export type ExecutiveRole = (typeof EXECUTIVE_ROLES)[number];
export type AdministratorRole = (typeof ADMINISTRATOR_ROLES)[number];
export type UserRole = (typeof ALL_ROLES)[number];

/**
 * Verificar si un rol es administrativo
 */
export function isAdminRole(role: string): role is AdminRole {
  return ADMIN_ROLES.includes(role as AdminRole);
}

/**
 * Verificar si un rol es de asesor
 */
export function isAdvisorRole(role: string): role is AdvisorRole {
  return ADVISOR_ROLES.includes(role as AdvisorRole);
}

/**
 * Verificar si un rol es ejecutivo
 */
export function isExecutiveRole(role: string): role is ExecutiveRole {
  return EXECUTIVE_ROLES.includes(role as ExecutiveRole);
}

/**
 * Verificar si un rol es de administrador
 */
export function isAdministratorRole(role: string): role is AdministratorRole {
  return ADMINISTRATOR_ROLES.includes(role as AdministratorRole);
}
