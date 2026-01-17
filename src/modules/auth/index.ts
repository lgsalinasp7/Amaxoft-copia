/**
 * Módulo de Autenticación
 *
 * Gestión de autenticación y autorización del sistema.
 * Nota: La implementación actual se mantiene en src/lib/auth*.ts
 * Este módulo re-exporta para mantener la organización modular.
 */

// Tipos
export * from "./types";

// Re-exportar implementación existente
// Estos archivos se mantienen en lib por compatibilidad con NextAuth
export { auth, handlers, signIn, signOut } from "@/lib/auth";
export {
  setAuthTokens,
  clearAuthCookies,
  getAuthTokens,
  hasValidAuthCookies,
} from "@/lib/auth-cookies";
export { jwtHelpers } from "@/lib/jwt-utils";
