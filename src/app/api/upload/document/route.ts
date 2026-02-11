import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";

// Intentar importar Vercel Blob (opcional)
let vercelBlobPut: typeof import("@vercel/blob").put | null = null;
try {
  const blob = await import("@vercel/blob");
  vercelBlobPut = blob.put;
} catch {
  console.log("[API Upload] Vercel Blob no disponible, usando Base64");
}

/**
 * @swagger
 * /api/upload/document:
 *   post:
 *     summary: Subir documento (PDF o imagen)
 *     description: Sube un documento (PDF, JPG, PNG, WEBP) a Vercel Blob Storage o como Base64 si Blob no está disponible. El archivo se envía como FormData. Límite 5MB (Base64) o 10MB (Blob).
 *     tags: [Subidas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Archivo a subir (PDF, JPG, PNG, WEBP)
 *               documentType:
 *                 type: string
 *                 description: Tipo de documento (opcional)
 *     responses:
 *       200:
 *         description: Documento subido exitosamente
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
 *                     fileName:
 *                       type: string
 *                     fileSize:
 *                       type: integer
 *                     contentType:
 *                       type: string
 *       400:
 *         description: Error de validación, archivo faltante o tipo no permitido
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
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const documentType = formData.get("documentType") as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No se proporcionó ningún archivo" },
        { status: 400 }
      );
    }

    // Validar tamaño (máximo 5MB para Base64, 10MB para Blob)
    const maxSize = process.env.BLOB_READ_WRITE_TOKEN ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: `El archivo no puede ser mayor a ${maxSize / 1024 / 1024}MB` },
        { status: 400 }
      );
    }

    // Validar tipo de archivo
    const validTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: "Solo se permiten archivos PDF o imágenes (JPG, PNG, WEBP)" },
        { status: 400 }
      );
    }

    let fileUrl: string;

    // Intentar usar Vercel Blob si está configurado
    if (process.env.BLOB_READ_WRITE_TOKEN && vercelBlobPut) {
      try {
        const timestamp = Date.now();
        const fileName = `users/documents/${timestamp}-${file.name}`;

        console.log(`[API Upload] Subiendo a Vercel Blob: ${fileName}`);

        const blob = await vercelBlobPut(fileName, file, {
          access: "public",
          contentType: file.type,
        });

        fileUrl = blob.url;
        console.log(`[API Upload] Subido a Vercel Blob: ${fileUrl}`);
      } catch (blobError) {
        console.error("[API Upload] Error con Vercel Blob, usando Base64:", blobError);
        // Fallback a Base64
        const buffer = await file.arrayBuffer();
        const base64 = Buffer.from(buffer).toString("base64");
        fileUrl = `data:${file.type};base64,${base64}`;
      }
    } else {
      // Usar Base64 Data URL (funciona sin servicios externos)
      console.log(`[API Upload] Usando Base64 para: ${file.name}`);
      const buffer = await file.arrayBuffer();
      const base64 = Buffer.from(buffer).toString("base64");
      fileUrl = `data:${file.type};base64,${base64}`;
      console.log(
        `[API Upload] Archivo convertido a Base64 (${Math.round(fileUrl.length / 1024)}KB)`
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        url: fileUrl,
        fileName: file.name,
        fileSize: file.size,
        contentType: file.type,
      },
    });
  } catch (error) {
    console.error("[API Upload] Error al subir documento:", error);
    return handleApiError(error);
  }
}
