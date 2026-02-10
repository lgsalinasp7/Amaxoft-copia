import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { z } from "zod";

export const runtime = "nodejs";

const validImageTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"] as const;

const uploadAvatarMetaSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.string().min(1),
  fileSize: z.number().int().positive(),
});

export async function GET(request: NextRequest) {
  try {
    // Autenticación (solo usuarios logueados deberían consultar esto desde el modal)
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const usesVercelBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
    const maxSizeBytes = usesVercelBlob ? 10 * 1024 * 1024 : 300 * 1024;

    return NextResponse.json({
      success: true,
      data: {
        maxSizeBytes,
        usesVercelBlob,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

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
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No se proporcionó ningún archivo" },
        { status: 400 }
      );
    }

    const metaValidation = uploadAvatarMetaSchema.safeParse({
      fileName: file.name,
      contentType: file.type,
      fileSize: file.size,
    });

    if (!metaValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos inválidos",
          details: metaValidation.error.issues,
        },
        { status: 400 }
      );
    }

    if (!validImageTypes.includes(file.type as (typeof validImageTypes)[number])) {
      return NextResponse.json(
        {
          success: false,
          error: "Tipo de archivo inválido. Solo se permiten imágenes JPG, PNG o WEBP",
        },
        { status: 400 }
      );
    }

    // Validar tamaño:
    // - Con Vercel Blob configurado: hasta 10MB
    // - Sin token: limitamos agresivo para evitar inflar la DB con Base64
    const maxSize = process.env.BLOB_READ_WRITE_TOKEN ? 10 * 1024 * 1024 : 300 * 1024; // 300KB
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          error: `El archivo no puede ser mayor a ${Math.round(maxSize / 1024)}KB`,
        },
        { status: 400 }
      );
    }

    let avatarUrl: string;

    // SECURITY: Use Vercel Blob for storage; Base64 only as fallback in development
    const useVzBlobStorage = !!process.env.BLOB_READ_WRITE_TOKEN;

    if (!useVzBlobStorage && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        {
          success: false,
          error: "Almacenamiento de archivos no configurado en producción",
        },
        { status: 503 }
      );
    }

    if (useVzBlobStorage) {
      try {
        const { put } = await import("@vercel/blob");
        const safeName = file.name.replace(/[^\w.\-]+/g, "_");
        const timestamp = Date.now();
        const fileName = `users/${user.id}/avatars/${timestamp}-${safeName}`;

        const blob = await put(fileName, file, {
          access: "public",
          contentType: file.type,
        });

        avatarUrl = blob.url;
      } catch (blobError) {
        // In production, blob failure is critical
        if (process.env.NODE_ENV === "production") {
          logger.error({ error: blobError, userId: user.id }, "Blob storage failed in production");
          return NextResponse.json(
            { success: false, error: "Error al almacenar archivo" },
            { status: 500 }
          );
        }

        // In development, fallback to Base64 as a convenience
        logger.warn(
          { error: blobError, userId: user.id },
          "Blob storage failed, using Base64 fallback"
        );
        const buffer = await file.arrayBuffer();
        const base64 = Buffer.from(buffer).toString("base64");
        avatarUrl = `data:${file.type};base64,${base64}`;
      }
    } else {
      // Development mode: allow Base64 storage for convenience but with smaller limit
      logger.warn({ userId: user.id }, "Using Base64 storage - not recommended for production");
      const buffer = await file.arrayBuffer();
      const base64 = Buffer.from(buffer).toString("base64");
      avatarUrl = `data:${file.type};base64,${base64}`;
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
