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
 * Endpoint para subir documentos
 * Usa Vercel Blob si está configurado, sino guarda como Data URL (Base64)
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
      console.log(`[API Upload] Archivo convertido a Base64 (${Math.round(fileUrl.length / 1024)}KB)`);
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

