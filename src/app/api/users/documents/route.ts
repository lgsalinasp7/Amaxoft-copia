import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { UserDocumentType } from "@prisma/client";

const uploadDocumentSchema = z.object({
  documentType: z.nativeEnum(UserDocumentType),
  fileName: z.string().min(1),
  fileUrl: z.string().url(),
  fileSize: z.number().int().positive(),
  mimeType: z.string().min(1),
});

/**
 * @swagger
 * /api/users/documents:
 *   post:
 *     summary: Subir documento del usuario
 *     description: Guarda la información de un documento subido a Vercel Blob Storage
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
 *               documentType:
 *                 type: string
 *                 enum: [CEDULA_COPIA, RUT, CAMARA_COMERCIO, CONTRATO_ALCANCE, CARTA_AUTORIZACION_FACTURA]
 *               fileName:
 *                 type: string
 *               fileUrl:
 *                 type: string
 *               fileSize:
 *                 type: number
 *               mimeType:
 *                 type: string
 *     responses:
 *       200:
 *         description: Documento guardado exitosamente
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
    const validation = uploadDocumentSchema.safeParse(body);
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

    const data = validation.data;

    // Verificar que no exista ya un documento del mismo tipo
    const existingDocument = await prisma.userDocument.findFirst({
      where: {
        userId: user.id,
        documentType: data.documentType,
      },
    });

    let document;
    if (existingDocument) {
      // Actualizar documento existente
      document = await prisma.userDocument.update({
        where: { id: existingDocument.id },
        data: {
          fileName: data.fileName,
          fileUrl: data.fileUrl,
          fileSize: data.fileSize,
          mimeType: data.mimeType,
          uploadedAt: new Date(),
        },
      });
    } else {
      // Crear nuevo documento
      document = await prisma.userDocument.create({
        data: {
          userId: user.id,
          documentType: data.documentType,
          fileName: data.fileName,
          fileUrl: data.fileUrl,
          fileSize: data.fileSize,
          mimeType: data.mimeType,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Documento guardado exitosamente",
      data: {
        documentId: document.id,
        documentType: document.documentType,
        fileName: document.fileName,
        fileUrl: document.fileUrl,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * @swagger
 * /api/users/documents:
 *   get:
 *     summary: Obtener documentos del usuario
 *     description: Retorna todos los documentos subidos por el usuario autenticado
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de documentos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function GET(request: NextRequest) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: [
        "USST",
        "USPR",
        "ASIN",
        "ASEX",
        "ADM1",
        "ADM2",
        "CEO1",
        "CEO2",
        "CEO3",
        "CEOM",
      ],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const { searchParams } = new URL(request.url);
    const targetUserId = searchParams.get("userId");

    // Si se proporciona userId y el usuario es admin/asesor, puede ver documentos de otros usuarios
    // De lo contrario, solo puede ver sus propios documentos
    const allowedRoles = ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];
    const canViewOtherUsers = allowedRoles.includes(user.role) && targetUserId;

    const userIdToQuery = canViewOtherUsers ? targetUserId : user.id;

    const documents = await prisma.userDocument.findMany({
      where: { userId: userIdToQuery },
      orderBy: { uploadedAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      documents,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
