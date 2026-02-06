/**
 * CSRF Token Endpoint
 *
 * Proporciona tokens CSRF para el cliente.
 * Los tokens se generan y almacenan en cookies HttpOnly.
 */

import { NextRequest, NextResponse } from "next/server";
import { generateAndSetCsrfToken } from "@/lib/middleware-modules/csrf";

/**
 * GET /api/csrf-token
 * Obtiene un token CSRF para usar en requests POST/PUT/DELETE/PATCH
 */
export async function GET(request: NextRequest) {
  const response = NextResponse.json({
    success: true,
    message: "CSRF token generado y establecido en cookie",
  });

  // Generar y establecer token CSRF en cookie
  const token = generateAndSetCsrfToken(response);

  // También retornar el token en el body para conveniencia del cliente
  // (aunque debería leerlo de la cookie)
  return NextResponse.json(
    {
      success: true,
      token,
      message:
        "CSRF token generado. Incluye este token en header 'x-csrf-token' para requests modificadores.",
    },
    {
      headers: response.headers,
    }
  );
}
