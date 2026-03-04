/**
 * Middleware Module: Tenant Session Validation
 *
 * Valida sesiones específicas de tenant para rutas /tenant/[slug]/*
 * Trabaja en conjunto con el sistema de autenticación centralizada.
 */

import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "@/lib/jwt-utils";
import type { TenantSessionPayload } from "@/modules/tenant-auth/types";

// JWT secret is retrieved at runtime with validation
// No fallback allowed - must be configured in environment

/**
 * Resultado de validación de sesión de tenant
 */
export interface TenantSessionValidationResult {
  isValid: boolean;
  payload?: TenantSessionPayload;
  error?: string;
}

/**
 * Extrae el token de sesión de tenant del request
 * Busca en: header Authorization, cookie tenant_session, query param
 */
export function extractTenantToken(request: NextRequest): string | null {
  // 1. Header Authorization (Bearer token)
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }

  // 2. Cookie tenant_session
  const cookieToken = request.cookies.get("tenant_session")?.value;
  if (cookieToken) {
    return cookieToken;
  }

  // 3. Header x-tenant-token (para APIs)
  const headerToken = request.headers.get("x-tenant-token");
  if (headerToken) {
    return headerToken;
  }

  return null;
}

/**
 * Valida un token de sesión de tenant
 * Nota: Esta es una validación básica en el middleware.
 * La validación completa (incluyendo tokenVersion) se hace en los servicios.
 */
export function validateTenantToken(token: string): TenantSessionValidationResult {
  try {
    const jwtSecret = getJwtSecret();
    const payload = jwt.verify(token, jwtSecret) as TenantSessionPayload;

    // Verificar que tiene los campos requeridos
    if (!payload.userId || !payload.tenantId || !payload.tenantSlug) {
      return {
        isValid: false,
        error: "Token incompleto",
      };
    }

    return {
      isValid: true,
      payload,
    };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return {
        isValid: false,
        error: "Sesión de tenant expirada",
      };
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return {
        isValid: false,
        error: "Token de tenant inválido",
      };
    }
    return {
      isValid: false,
      error: "Error de validación",
    };
  }
}

/**
 * Verifica si el token de tenant corresponde al slug de la ruta
 */
export function tokenMatchesTenantSlug(payload: TenantSessionPayload, routeSlug: string): boolean {
  return payload.tenantSlug === routeSlug;
}

/**
 * Extrae el slug del tenant de una ruta /tenant/[slug]/...
 */
export function extractTenantSlugFromPath(pathname: string): string | null {
  const match =
    pathname.match(/^\/tenant\/([^/]+)/) || pathname.match(/^\/api\/tenant\/([^/]+)/);
  return match ? match[1] : null;
}

/**
 * Determina si una ruta de tenant requiere sesión de tenant activa
 * Algunas rutas dentro de /tenant/ pueden ser públicas
 */
export function requiresTenantSession(pathname: string): boolean {
  if (pathname.startsWith("/api/tenant/")) {
    // Todas las rutas API tenant requieren sesión válida
    return true;
  }

  // Rutas públicas dentro de tenant
  const publicTenantPaths = [
    /^\/tenant\/[^/]+\/login$/,
    /^\/tenant\/[^/]+\/change-password$/,
    /^\/tenant\/[^/]+\/forgot-password$/,
    /^\/tenant\/[^/]+\/auth\/.*$/,
  ];

  return !publicTenantPaths.some((pattern) => pattern.test(pathname));
}

/**
 * Valida completamente una sesión de tenant para el middleware
 */
export function validateTenantSessionForRoute(
  request: NextRequest,
  routeSlug: string
): TenantSessionValidationResult & { requiresSession: boolean } {
  const pathname = request.nextUrl.pathname;

  // Verificar si la ruta requiere sesión
  if (!requiresTenantSession(pathname)) {
    return {
      isValid: true,
      requiresSession: false,
    };
  }

  // Extraer y validar token
  const token = extractTenantToken(request);

  if (!token) {
    return {
      isValid: false,
      requiresSession: true,
      error: "Sesión de tenant requerida",
    };
  }

  const validation = validateTenantToken(token);

  if (!validation.isValid) {
    return {
      ...validation,
      requiresSession: true,
    };
  }

  // Verificar que el token corresponde al tenant de la ruta
  if (!tokenMatchesTenantSlug(validation.payload!, routeSlug)) {
    return {
      isValid: false,
      requiresSession: true,
      error: "Token no corresponde al tenant",
    };
  }

  return {
    isValid: true,
    payload: validation.payload,
    requiresSession: true,
  };
}
