/**
 * CSRF Token Endpoint
 *
 * Proporciona tokens CSRF para el cliente.
 * Los tokens se generan y almacenan en cookies HttpOnly.
 */

import { NextRequest, NextResponse } from "next/server";
import { generateAndSetCsrfToken } from "@/lib/middleware-modules/csrf";

/**
 * @swagger
 * /api/csrf-token:
 *   get:
 *     summary: Obtener token CSRF (alternativo)
 *     description: Genera un token CSRF y lo establece en cookie HttpOnly. Incluir el token en header 'x-csrf-token' para requests modificadores (POST/PUT/DELETE/PATCH).
 *     tags: [Seguridad]
 *     security: []
 *     responses:
 *       200:
 *         description: Token CSRF generado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 token:
 *                   type: string
 *                   description: Token CSRF para incluir en headers
 *                 message:
 *                   type: string
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
