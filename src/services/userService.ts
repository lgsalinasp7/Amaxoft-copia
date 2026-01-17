/**
 * @deprecated Este archivo se mantiene por compatibilidad.
 * Usar: import { userService } from "@/modules/users";
 *
 * Este archivo re-exporta desde el módulo de usuarios.
 */

// Re-exportar todo desde el módulo de usuarios
export { userService, UserService } from "@/modules/users";

// Re-exportar tipos para compatibilidad
export type {
  CreateUserDTO as CreateUserData,
  UpdateUserDTO as UpdateUserData,
  UserFilters,
  UserListResponse,
} from "@/modules/users";
