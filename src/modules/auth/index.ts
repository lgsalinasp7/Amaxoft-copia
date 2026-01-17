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
export * from "@/lib/auth";
export {
  createAuthCookie,
  clearAuthCookie,
  setAuthCookie,
  removeAuthCookie,
  getCookieExpirationDate,
} from "@/lib/auth-cookies";
export * from "@/lib/jwt-utils";
