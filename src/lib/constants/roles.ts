import { UserRole } from "@prisma/client";

/**
 * Todos los roles del sistema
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
 * Roles de clientes (usuarios finales)
 */
export const CLIENT_ROLES: UserRole[] = [UserRole.USST, UserRole.USPR, UserRole.USPL];

/**
 * Roles de asesores
 */
export const ADVISOR_ROLES: UserRole[] = [UserRole.ASIN, UserRole.ASEX];

/**
 * Roles de administradores
 */
export const ADMIN_ROLES: UserRole[] = [UserRole.ADM1, UserRole.ADM2];

/**
 * Roles de CEO/Dirección
 */
export const CEO_ROLES: UserRole[] = [UserRole.CEO1, UserRole.CEO2, UserRole.CEO3, UserRole.CEOM];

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
