import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const querySchema = z.object({
  email: z.string().email("Email inválido"),
});

/**
 * @swagger
 * /api/users/check-email:
 *   get:
 *     summary: Verificar si un email existe
 *     description: Verifica si un email ya está registrado en el sistema
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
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
 *         description: Información del email
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     exists:
 *                       type: boolean
 *                     isCurrentUser:
 *                       type: boolean
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autorizado
 */
export async function GET(request: NextRequest) {
  try {
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const { searchParams } = new URL(request.url);
    const query = Object.fromEntries(searchParams.entries());

    const validation = querySchema.safeParse(query);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { email } = validation.data;

    // Verificar si el email existe
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    const exists = !!existingUser;
    const isCurrentUser = existingUser?.id === user.id;

    return NextResponse.json({
      success: true,
      data: {
        exists,
        isCurrentUser,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
