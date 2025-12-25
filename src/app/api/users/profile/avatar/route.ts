import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const uploadAvatarSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.string().min(1),
  fileSize: z
    .number()
    .int()
    .positive()
    .max(10 * 1024 * 1024), // Máximo 10MB
});

/**
 * @swagger
 * /api/users/profile/avatar:
 *   post:
 *     summary: Subir y actualizar avatar del usuario
 *     description: Sube una imagen de avatar a Vercel Blob Storage y actualiza el perfil del usuario autenticado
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
 *               fileSize:
 *                 type: number
 *               fileUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Avatar actualizado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  try {
    // Autenticación
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const body = await request.json();

    // Validar datos
    const validation = uploadAvatarSchema.safeParse({
      fileName: body.fileName,
      contentType: body.contentType,
      fileSize: body.fileSize,
    });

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

    // Validar tipo de archivo
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(body.contentType)) {
      return NextResponse.json(
        {
          success: false,
          error: "Tipo de archivo inválido. Solo se permiten imágenes JPG, PNG o WEBP",
        },
        { status: 400 }
      );
    }

    // Si ya se subió el archivo (fileUrl viene del cliente), usar esa URL
    // Si no, necesitamos recibir el archivo como FormData
    let avatarUrl: string;

    if (body.fileUrl) {
      // El archivo ya fue subido por el cliente usando @vercel/blob
      avatarUrl = body.fileUrl;
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "URL del archivo es requerida",
        },
        { status: 400 }
      );
    }

    // Actualizar avatar en la base de datos
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        profilePhoto: avatarUrl,
        image: avatarUrl, // Mantener consistencia con ambos campos
      },
      select: {
        id: true,
        email: true,
        name: true,
        profilePhoto: true,
        image: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Avatar actualizado exitosamente",
      data: {
        avatarUrl: updatedUser.profilePhoto || updatedUser.image,
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          name: updatedUser.name,
        },
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
