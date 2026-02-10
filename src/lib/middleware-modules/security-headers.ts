/**
 * Security Headers
 *
 * Aplica headers de seguridad a todas las respuestas HTTP.
 * Implementa CSP con nonces para mayor seguridad.
 */

import { NextRequest, NextResponse } from "next/server";

/**
 * Genera una CSP segura con nonce para scripts y estilos
 * @param nonce - Nonce único para este request
 * @returns String CSP configurado
 */
function generateCSP(nonce: string): string {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'`, // Solo scripts con nonce válido
    `style-src 'self' 'nonce-${nonce}' https://fonts.googleapis.com`, // Estilos con nonce + Google Fonts
    "img-src 'self' data: https: blob:", // Imágenes desde self, data URIs, HTTPS y blob
    "font-src 'self' https://fonts.gstatic.com", // Fuentes desde self y Google Fonts
    "connect-src 'self' https://api.mercadopago.com https://sentry.io https://events.pagerduty.com", // APIs externas con CSP allowed
    "frame-ancestors 'none'", // Prevenir clickjacking
    "base-uri 'self'", // Solo permitir base tags desde self
    "form-action 'self'", // Solo permitir forms a self
    "upgrade-insecure-requests", // Upgrade HTTP a HTTPS automáticamente
  ];

  return directives.join("; ");
}

/**
 * Aplica security headers a una respuesta
 * Genera un nonce único por request para CSP
 *
 * @param response - La respuesta de NextResponse
 * @param request - La request de NextRequest (opcional, para generar nonce)
 * @returns Objeto con la respuesta modificada y el nonce generado
 */
export function applySecurityHeaders(
  response: NextResponse,
  request?: NextRequest
): { response: NextResponse; nonce: string } {
  const isProduction = process.env.NODE_ENV === "production";

  // Generar nonce único para este request
  // Usar Web Crypto API (disponible en Edge Runtime)
  const nonce = crypto.randomUUID();

  // Generar CSP seguro con nonce
  const csp = generateCSP(nonce);

  // Aplicar headers de seguridad
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  // HSTS siempre en producción (requiere HTTPS)
  if (isProduction) {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload"
    );
  }

  return { response, nonce };
}
