/**
 * CSRF Protection Middleware
 *
 * Implementa protección contra Cross-Site Request Forgery (CSRF) attacks.
 * Genera tokens CSRF únicos y los valida en requests que modifican estado.
 */

import { NextRequest, NextResponse } from "next/server";

const CSRF_COOKIE_NAME = "__csrf";
const CSRF_HEADER_NAME = "x-csrf-token";

/**
 * Genera un token CSRF único
 * Usa Web Crypto API compatible con Edge Runtime
 * @returns Token CSRF de 32 caracteres
 */
export function generateCsrfToken(): string {
  // Usar Web Crypto API (disponible en Edge Runtime)
  // crypto.randomUUID() está disponible en Edge Runtime de Next.js
  return crypto.randomUUID().replace(/-/g, "");
}

/**
 * Establece el token CSRF en una cookie HttpOnly
 * @param response - Respuesta de NextResponse
 * @param token - Token CSRF a establecer
 */
export function setCsrfCookie(response: NextResponse, token: string): void {
  response.cookies.set(CSRF_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24, // 24 horas
  });
}

/**
 * Comparación segura contra timing attacks
 * Compara dos strings de forma constante en tiempo para prevenir ataques de timing
 * @param a - Primer string
 * @param b - Segundo string
 * @returns true si son iguales, false en caso contrario
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

/**
 * Valida el token CSRF de una request
 * Compara el token de la cookie con el token del header
 * @param request - Request de NextRequest
 * @returns true si el token es válido, false en caso contrario
 */
export function validateCsrfToken(request: NextRequest): boolean {
  const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;
  const headerToken = request.headers.get(CSRF_HEADER_NAME);

  if (!cookieToken || !headerToken) {
    return false;
  }

  // Comparación segura contra timing attacks
  return timingSafeEqual(cookieToken, headerToken);
}

/**
 * Resultado de la validación CSRF
 */
export interface CsrfResult {
  success: boolean;
  response?: NextResponse;
}

/**
 * Valida CSRF para métodos que modifican estado
 * Solo valida en métodos POST, PUT, DELETE, PATCH
 * @param request - Request de NextRequest
 * @returns Resultado de la validación
 */
export async function withCsrf(request: NextRequest): Promise<CsrfResult> {
  // Solo validar en métodos que modifican estado
  if (!["POST", "PUT", "DELETE", "PATCH"].includes(request.method)) {
    return { success: true };
  }

  // Validar token CSRF
  if (!validateCsrfToken(request)) {
    return {
      success: false,
      response: NextResponse.json(
        {
          success: false,
          error: "Token CSRF inválido o faltante",
          errorCode: "CSRF_TOKEN_INVALID",
        },
        { status: 403 }
      ),
    };
  }

  return { success: true };
}

/**
 * Genera y establece un token CSRF en la respuesta
 * Útil para endpoints GET que necesitan proporcionar el token al cliente
 * @param response - Respuesta de NextResponse
 * @returns Token CSRF generado
 */
export function generateAndSetCsrfToken(response: NextResponse): string {
  const token = generateCsrfToken();
  setCsrfCookie(response, token);
  return token;
}
