import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";

const serviceIdSchema = z.object({
  id: z.string().min(1),
});

const serviceUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.number().nonnegative().optional(),
  pricingType: z.enum(["FIXED", "PER_HOUR", "PER_MONTH", "PER_MODULE"]).optional(),
  minQuantity: z.number().int().min(1).optional(),
  maxQuantity: z.number().int().min(1).optional(),
  categoryId: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
});

/**
 * @swagger
 * /api/services/{id}:
 *   get:
 *     summary: Obtener servicio por ID
 *     description: Obtiene los detalles de un servicio específico incluyendo su categoría
 *     tags: [Servicios]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del servicio
 *     responses:
 *       200:
 *         description: Servicio obtenido exitosamente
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
 *                     name:
 *                       type: string
 *                     description:
 *                       type: string
 *                     price:
 *                       type: number
 *                     pricingType:
 *                       type: string
 *                       enum: [FIXED, PER_HOUR, PER_MONTH, PER_MODULE]
 *                     minQuantity:
 *                       type: integer
 *                     maxQuantity:
 *                       type: integer
 *                     isActive:
 *                       type: boolean
 *                     category:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         description:
 *                           type: string
 *                         image:
 *                           type: string
 *                         color:
 *                           type: string
 *                         icon:
 *                           type: string
 *       400:
 *         description: ID de servicio inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Servicio no encontrado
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
 *     summary: Actualizar servicio
 *     description: Actualiza los datos de un servicio existente. Requiere autenticación de administrador.
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del servicio
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *                 minimum: 0
 *               pricingType:
 *                 type: string
 *                 enum: [FIXED, PER_HOUR, PER_MONTH, PER_MODULE]
 *               minQuantity:
 *                 type: integer
 *                 minimum: 1
 *               maxQuantity:
 *                 type: integer
 *                 minimum: 1
 *               categoryId:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Servicio actualizado exitosamente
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
 *         description: Servicio o categoría no encontrada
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
 *     summary: Eliminar servicio
 *     description: Elimina un servicio (soft delete - lo marca como inactivo). Requiere autenticación de administrador.
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del servicio
 *     responses:
 *       200:
 *         description: Servicio eliminado exitosamente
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
 *                   example: Servicio eliminado exitosamente
 *       400:
 *         description: ID de servicio inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Servicio no encontrado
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
    const validation = serviceIdSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "ID de servicio inválido" },
        { status: 400 }
      );
    }

    const { id } = validation.data;

    const service = await prisma.service.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
            image: true,
            color: true,
            icon: true,
          },
        },
      },
    });

    if (!service) {
      return NextResponse.json(
        { success: false, error: "Servicio no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: service,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * PUT /api/services/{id}
 * Actualizar un servicio
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const validation = serviceIdSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "ID de servicio inválido" },
        { status: 400 }
      );
    }

    const { id } = validation.data;
    const body = await request.json();
    const dataValidation = serviceUpdateSchema.safeParse(body);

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
    const exists = await prisma.service.findUnique({
      where: { id },
    });

    if (!exists) {
      return NextResponse.json(
        { success: false, error: "Servicio no encontrado" },
        { status: 404 }
      );
    }

    // Si se está cambiando la categoría, verificar que existe
    if (dataValidation.data.categoryId) {
      const category = await prisma.serviceCategory.findUnique({
        where: { id: dataValidation.data.categoryId },
      });

      if (!category) {
        return NextResponse.json(
          { success: false, error: "Categoría no encontrada" },
          { status: 404 }
        );
      }
    }

    const service = await prisma.service.update({
      where: { id },
      data: dataValidation.data,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
            image: true,
            color: true,
            icon: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: service,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * DELETE /api/services/{id}
 * Eliminar un servicio (soft delete)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const validation = serviceIdSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "ID de servicio inválido" },
        { status: 400 }
      );
    }

    const { id } = validation.data;

    // Verificar que existe
    const exists = await prisma.service.findUnique({
      where: { id },
    });

    if (!exists) {
      return NextResponse.json(
        { success: false, error: "Servicio no encontrado" },
        { status: 404 }
      );
    }

    // Soft delete (marcar como inactivo)
    await prisma.service.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      message: "Servicio eliminado exitosamente",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
