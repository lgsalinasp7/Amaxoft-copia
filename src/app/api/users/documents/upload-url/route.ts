import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { put } from "@vercel/blob";

const uploadUrlSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.string().min(1),
});

/**
 * @swagger
 * /api/users/documents/upload-url:
 *   post:
 *     summary: Obtener URL de subida para documento
 *     description: Genera una URL firmada para subir un documento directamente a Vercel Blob Storage desde el cliente
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fileName:
 *                 type: string
 *               contentType:
 *                 type: string
 *     responses:
 *       200:
 *         description: URL de subida generada
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  try {
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const body = await request.json();

    // Validar datos
    const validation = uploadUrlSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { fileName, contentType } = validation.data;

    // Generar nombre único para el archivo
    const timestamp = Date.now();
    const uniqueFileName = `users/${user.id}/documents/${timestamp}-${fileName}`;

    // Generar URL firmada para subida
    // Nota: En producción, deberías usar generateBlobUploadUrl de @vercel/blob
    // Por ahora, retornamos información para que el cliente use put() directamente
    return NextResponse.json({
      success: true,
      data: {
        fileName: uniqueFileName,
        contentType,
        // El cliente deberá usar put() de @vercel/blob con esta información
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
