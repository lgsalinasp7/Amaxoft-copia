import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";

const advertisementIdSchema = z.object({
  id: z.string().min(1),
});

const advertisementUpdateSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  image: z.string().min(1).optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
  bgColor: z.string().optional(),
  features: z.array(z.string()).optional(),
  displayOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
  imagePosition: z.string().optional(),
  objectFit: z.string().optional(),
});

/**
 * @swagger
 * /api/advertisements/{id}:
 *   get:
 *     summary: Obtener anuncio por ID
 *     description: Obtiene los detalles de una publicidad específica por su ID
 *     tags: [Anuncios]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la publicidad
 *     responses:
 *       200:
 *         description: Publicidad obtenida exitosamente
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
 *                     id:
 *                       type: string
 *                     title:
 *                       type: string
 *                     description:
 *                       type: string
 *                     image:
 *                       type: string
 *                     icon:
 *                       type: string
 *                     color:
 *                       type: string
 *                     bgColor:
 *                       type: string
 *                     features:
 *                       type: array
 *                       items:
 *                         type: string
 *                     displayOrder:
 *                       type: integer
 *                     isActive:
 *                       type: boolean
 *                     imagePosition:
 *                       type: string
 *                     objectFit:
 *                       type: string
 *       400:
 *         description: ID de publicidad inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Publicidad no encontrada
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
 *   put:
 *     summary: Actualizar anuncio/publicidad
 *     description: Actualiza los datos de una publicidad existente. Requiere autenticación de administrador.
 *     tags: [Anuncios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la publicidad
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               image:
 *                 type: string
 *               icon:
 *                 type: string
 *               color:
 *                 type: string
 *               bgColor:
 *                 type: string
 *               features:
 *                 type: array
 *                 items:
 *                   type: string
 *               displayOrder:
 *                 type: integer
 *               isActive:
 *                 type: boolean
 *               imagePosition:
 *                 type: string
 *               objectFit:
 *                 type: string
 *     responses:
 *       200:
 *         description: Publicidad actualizada exitosamente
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
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Publicidad no encontrada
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
 *   delete:
 *     summary: Eliminar anuncio/publicidad
 *     description: Elimina una publicidad (soft delete - la marca como inactiva). Requiere autenticación de administrador.
 *     tags: [Anuncios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la publicidad
 *     responses:
 *       200:
 *         description: Publicidad eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Publicidad eliminada exitosamente
 *       400:
 *         description: ID de publicidad inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Publicidad no encontrada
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
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const validation = advertisementIdSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "ID de publicidad inválido" },
        { status: 400 }
      );
    }

    const { id } = validation.data;

    const advertisement = await prisma.advertisement.findUnique({
      where: { id },
    });

    if (!advertisement) {
      return NextResponse.json(
        { success: false, error: "Publicidad no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: advertisement,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * PUT /api/advertisements/{id}
 * Actualizar una publicidad
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const validation = advertisementIdSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "ID de publicidad inválido" },
        { status: 400 }
      );
    }

    const { id } = validation.data;
    const body = await request.json();
    const dataValidation = advertisementUpdateSchema.safeParse(body);

    if (!dataValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos inválidos",
          details: dataValidation.error.issues,
        },
        { status: 400 }
      );
    }

    // Verificar que existe
    const exists = await prisma.advertisement.findUnique({
      where: { id },
    });

    if (!exists) {
      return NextResponse.json(
        { success: false, error: "Publicidad no encontrada" },
        { status: 404 }
      );
    }

    const advertisement = await prisma.advertisement.update({
      where: { id },
      data: dataValidation.data,
    });

    return NextResponse.json({
      success: true,
      data: advertisement,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * DELETE /api/advertisements/{id}
 * Eliminar una publicidad (soft delete)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const validation = advertisementIdSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "ID de publicidad inválido" },
        { status: 400 }
      );
    }

    const { id } = validation.data;

    // Verificar que existe
    const exists = await prisma.advertisement.findUnique({
      where: { id },
    });

    if (!exists) {
      return NextResponse.json(
        { success: false, error: "Publicidad no encontrada" },
        { status: 404 }
      );
    }

    // Soft delete (marcar como inactivo)
    await prisma.advertisement.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      message: "Publicidad eliminada exitosamente",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
