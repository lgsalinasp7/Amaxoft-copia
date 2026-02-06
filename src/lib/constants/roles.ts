import { UserRole } from "@prisma/client";

/**
 * Constantes de Roles del Sistema
 * 
 * Define todos los roles y grupos de roles para uso consistente en toda la aplicación.
 * Esto elimina la repetición de arrays de roles en múltiples lugares.
 */

/**
 * Objeto con todos los roles del sistema
 * Útil para referencias tipadas
 */
export const ROLES = {
  // Usuarios
  USST: UserRole.USST, // Usuario Estándar
  USPR: UserRole.USPR, // Usuario Premium
  USPL: UserRole.USPL, // Usuario Platinum

  // Asesores
  ASIN: UserRole.ASIN, // Asesor Interno
  ASEX: UserRole.ASEX, // Asesor Externo

  // Administradores
  ADM1: UserRole.ADM1, // Admin Nivel 1
  ADM2: UserRole.ADM2, // Admin Nivel 2

  // Directivos
  CEO1: UserRole.CEO1,
  CEO2: UserRole.CEO2,
  CEO3: UserRole.CEO3,
  CEOM: UserRole.CEOM, // CEO Master
} as const;

/**
 * Tipo para códigos de rol
 */
export type RoleCode = UserRole;

/**
 * Todos los roles del sistema (array)
 */
export const ALL_ROLES: UserRole[] = [
  UserRole.USST, // Usuario Estándar
  UserRole.USPR, // Usuario Pro
  UserRole.USPL, // Usuario Plus
  UserRole.ASIN, // Asesor Interno
  UserRole.ASEX, // Asesor Externo
  UserRole.ADM1, // Administrador Nivel 1
  UserRole.ADM2, // Administrador Nivel 2
  UserRole.CEO1, // CEO Nivel 1
  UserRole.CEO2, // CEO Nivel 2
  UserRole.CEO3, // CEO Nivel 3
  UserRole.CEOM, // CEO Master
];

/**
 * Grupos de roles predefinidos
 * Útiles para simplificar la configuración de permisos en rutas API
 */
export const ROLE_GROUPS = {
  // Grupos básicos
  ALL_USERS: [ROLES.USST, ROLES.USPR, ROLES.USPL] as UserRole[],
  ALL_ADVISORS: [ROLES.ASIN, ROLES.ASEX] as UserRole[],
  ALL_ADMINS: [ROLES.ADM1, ROLES.ADM2] as UserRole[],
  ALL_EXECUTIVES: [ROLES.CEO1, ROLES.CEO2, ROLES.CEO3, ROLES.CEOM] as UserRole[],

  // Combinaciones comunes
  AUTHENTICATED: ALL_ROLES, // Todos los usuarios autenticados
  STAFF: [
    ROLES.ASIN,
    ROLES.ASEX,
    ROLES.ADM1,
    ROLES.ADM2,
    ROLES.CEO1,
    ROLES.CEO2,
    ROLES.CEO3,
    ROLES.CEOM,
  ] as UserRole[],
  MANAGEMENT: [
    ROLES.ADM1,
    ROLES.ADM2,
    ROLES.CEO1,
    ROLES.CEO2,
    ROLES.CEO3,
    ROLES.CEOM,
  ] as UserRole[],

  // Combinaciones adicionales para casos específicos
  USERS_AND_MANAGEMENT: [
    ROLES.USST,
    ROLES.USPR,
    ROLES.USPL,
    ROLES.ADM1,
    ROLES.ADM2,
    ROLES.CEO1,
    ROLES.CEO2,
    ROLES.CEO3,
    ROLES.CEOM,
  ] as UserRole[],

  // Admin nivel 1 + todos los CEOs (para operaciones críticas)
  SENIOR_MANAGEMENT: [
    ROLES.ADM1,
    ROLES.CEO1,
    ROLES.CEO2,
    ROLES.CEO3,
    ROLES.CEOM,
  ] as UserRole[],

  // Todos excepto usuarios básicos (staff completo)
  NON_CLIENTS: [
    ROLES.ASIN,
    ROLES.ASEX,
    ROLES.ADM1,
    ROLES.ADM2,
    ROLES.CEO1,
    ROLES.CEO2,
    ROLES.CEO3,
    ROLES.CEOM,
  ] as UserRole[],
} as const;

/**
 * Roles de clientes (usuarios finales) - alias para compatibilidad
 */
export const CLIENT_ROLES: UserRole[] = ROLE_GROUPS.ALL_USERS;

/**
 * Roles de asesores - alias para compatibilidad
 */
export const ADVISOR_ROLES: UserRole[] = ROLE_GROUPS.ALL_ADVISORS;

/**
 * Roles de administradores - alias para compatibilidad
 */
export const ADMIN_ROLES: UserRole[] = ROLE_GROUPS.ALL_ADMINS;

/**
 * Roles de CEO/Dirección - alias para compatibilidad
 */
export const CEO_ROLES: UserRole[] = ROLE_GROUPS.ALL_EXECUTIVES;

/**
 * Roles que requieren autenticación para acceder a /api/auth/me
 * Por defecto, todos los roles están permitidos
 */
export const ALLOWED_AUTH_ROLES: UserRole[] = ALL_ROLES;

/**
 * Verifica si un rol está en la lista de roles permitidos
 * @param role - Rol a verificar
 * @param allowedRoles - Lista de roles permitidos (default: ALL_ROLES)
 * @returns true si el rol está permitido
 */
export function isRoleAllowed(role: UserRole, allowedRoles: UserRole[] = ALL_ROLES): boolean {
  return allowedRoles.includes(role);
}
