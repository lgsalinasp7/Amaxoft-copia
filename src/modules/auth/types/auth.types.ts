/**
 * Tipos del módulo de Autenticación
 *
 * Define todas las interfaces y tipos relacionados con autenticación.
 */

import { UserRole } from "@prisma/client";

// ============================================================================
// Tokens y Sesiones
// ============================================================================

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  customId?: string;
  exp?: number;
  iat?: number;
}

export interface SessionData {
  user: {
    id: string;
    email: string;
    name?: string;
    role: UserRole;
    customId?: string;
    image?: string;
  };
  expires: string;
}

export interface AuthCookies {
  accessToken?: string;
  refreshToken?: string;
}

// ============================================================================
// Credenciales
// ============================================================================

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  name: string;
  phone?: string;
  acceptedTerms: boolean;
  acceptedDataPolicy: boolean;
  acceptedMarketing?: boolean;
}

// ============================================================================
// OAuth
// ============================================================================

export interface GoogleProfile {
  id: string;
  email: string;
  name: string;
  picture?: string;
  verified_email?: boolean;
}

// ============================================================================
// Resultados de Operaciones
// ============================================================================

export interface AuthResult {
  success: boolean;
  user?: SessionData["user"];
  accessToken?: string;
  refreshToken?: string;
  error?: string;
}

export interface VerifyTokenResult {
  valid: boolean;
  payload?: TokenPayload;
  error?: string;
}

// ============================================================================
// Roles y Permisos
// ============================================================================

export interface RolePermissions {
  role: UserRole;
  permissions: string[];
  canAccessAdmin: boolean;
  canAccessTenant: boolean;
  level: number;
}

export type RoleHierarchy = Record<UserRole, number>;
