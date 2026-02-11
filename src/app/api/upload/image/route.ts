import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { handleApiError } from "@/lib/error-handler";

/**
 * POST /api/upload/image?filename=image.png&folder=memberships
 * Sube una imagen a Vercel Blob Storage
 *
 * Siguiendo el patrón recomendado por Vercel:
 * - El archivo se envía como body directo (no FormData)
 * - El filename se pasa como query param
 * - Límite de servidor: 4.5 MB
 */

/**
 * @swagger
 * /api/upload/image:
 *   post:
 *     summary: Subir imagen a Vercel Blob
 *     description: Sube una imagen (JPG, PNG, WEBP, GIF) a Vercel Blob Storage. El archivo se envía como body directo, el nombre como query param.
 *     tags: [Subidas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: Nombre del archivo (incluye extensión)
 *       - in: query
 *         name: folder
 *         required: false
 *         schema:
 *           type: string
 *         description: Carpeta destino (por defecto 'images')
 *     requestBody:
 *       required: true
 *       content:
 *         application/octet-stream:
 *           schema:
 *             type: string
 *             format: binary
 *     responses:
 *       200:
 *         description: Imagen subida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     url:
 *                       type: string
 *                       format: uri
 *                       example: "https://..."
 *                     pathname:
 *                       type: string
 *       400:
 *         description: Error de validación o tipo de archivo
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

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filename = searchParams.get("filename");
    const folder = searchParams.get("folder") || "images";

    if (!filename) {
      return NextResponse.json(
        { success: false, error: "No se proporcionó nombre de archivo" },
        { status: 400 }
      );
    }

    // Validar extensión del archivo
    const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
    const ext = filename.toLowerCase().slice(filename.lastIndexOf("."));
    if (!allowedExtensions.includes(ext)) {
      return NextResponse.json(
        {
          success: false,
          error: "Tipo de archivo no permitido. Use JPG, PNG, WEBP o GIF.",
        },
        { status: 400 }
      );
    }

    // Generar nombre único y sanitizado
    const timestamp = Date.now();
    const sanitizedName = filename.replace(/[^a-zA-Z0-9.-]/g, "_");
    const fullPath = `${folder}/${timestamp}-${sanitizedName}`;

    // Subir a Vercel Blob (usando request.body como recomienda Vercel)
    const blob = await put(fullPath, request.body as ReadableStream, {
      access: "public",
    });

    return NextResponse.json({
      success: true,
      data: {
        url: blob.url,
        pathname: blob.pathname,
      },
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    return handleApiError(error);
  }
}
