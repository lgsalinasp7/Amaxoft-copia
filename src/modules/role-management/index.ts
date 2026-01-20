/**
 * Módulo de Gestión de Roles
 *
 * Proporciona funcionalidad para:
 * - Gestión de tipos de aplicación (AppTypeConfig)
 * - Gestión de roles por tipo de app (AppRole)
 * - Gestión de permisos (Permission)
 * - Validación de permisos de usuarios
 */

// Tipos
export * from "./types";

// Repositorios
export {
  appTypeConfigRepository,
  appRoleRepository,
  permissionRepository,
} from "./repository";

// Servicios
export {
  roleManagementService,
  permissionCheckService,
} from "./services";
