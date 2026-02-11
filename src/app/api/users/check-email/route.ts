/**
 * API Route para verificar si un email ya existe
 *
 * GET /api/users/check-email?email=xxx - Verificar si el email existe
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { withAuth } from "@/lib/middleware-modules/auth";
import { prismaMain } from "@/infrastructure/database/prisma-main";

/**
 * @swagger
 * /api/users/check-email:
 *   get:
 *     summary: Verificar disponibilidad de email
 *     description: Verifica si un email ya está registrado en el sistema
 *     tags: [Usuarios]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: Email a verificar
 *     responses:
 *       200:
 *         description: Verificación realizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 exists:
 *                   type: boolean
 *                   description: Indica si el email ya está registrado
 *                   example: false
 *       400:
 *         description: Email no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function GET(request: NextRequest) {
  const auth = await withAuth(request);

  if (!auth.success) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) {
      throw createError.validation("Email es requerido", ErrorCode.INVALID_INPUT);
    }

    const user = await prismaMain.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      select: { id: true },
    });

    return NextResponse.json({
      success: true,
      exists: !!user,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
