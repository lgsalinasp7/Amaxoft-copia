/**
 * CSRF Token Endpoint
 *
 * Este endpoint genera y devuelve un token CSRF para el cliente.
 * El token se establece en una cookie HttpOnly y también se devuelve
 * en el body para que el cliente pueda incluirlo en el header de requests.
 *
 * Uso en el cliente:
 * 1. Hacer GET /api/csrf para obtener el token
 * 2. Incluir el token en el header "x-csrf-token" en requests POST/PUT/DELETE
 */

import { NextResponse } from "next/server";
import { generateAndSetCsrfToken } from "@/lib/middleware-modules/csrf";

/**
 * GET /api/csrf
 *
 * Genera un nuevo token CSRF y lo devuelve al cliente.
 * También establece el token en una cookie HttpOnly.
 */
export async function GET() {
  const response = NextResponse.json({
    success: true,
    message: "Token CSRF generado correctamente",
  });

  // Generar y establecer el token CSRF
  const token = generateAndSetCsrfToken(response);

  // También incluir el token en el body para que el cliente pueda usarlo
  return NextResponse.json(
    {
      success: true,
      data: {
        csrfToken: token,
      },
      message:
        "Token CSRF generado correctamente. Incluir en header 'x-csrf-token' para requests POST/PUT/DELETE.",
    },
    {
      headers: response.headers,
    }
  );
}
