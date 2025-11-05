import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const productIdSchema = z.object({
  id: z.string().min(1)
});

const productUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  sku: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  categoryId: z.string().min(1).optional(),
  basePrice: z.number().positive().optional(),
  stock: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
  imageThumbnail: z.string().optional(),
  cardFeatures: z.string().optional(),
  primaryColor: z.string().optional(),
  gradientStart: z.string().optional(),
  gradientEnd: z.string().optional(),
  cardBackgroundStyle: z.string().optional(),
  modalTitle: z.string().optional(),
  modalDescription: z.string().optional(),
  modalDetailedFeatures: z.string().optional(),
  modalBenefits: z.string().optional(),
  modalImageLarge: z.string().optional(),
  modalImageGallery: z.string().optional(),
  pdfEnabled: z.boolean().optional(),
  pdfType: z.string().optional(),
  pdfCanvaPages: z.string().optional(),
  pdfSections: z.string().optional(),
});

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Obtener producto por ID
 *     description: Obtiene los detalles completos de un producto específico (endpoint público)
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Producto obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *       404:
 *         description: Producto no encontrado
 *       500:
 *         description: Error interno del servidor
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const validation = productIdSchema.safeParse(resolvedParams);
    
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'ID de producto inválido'
        },
        { status: 400 }
      );
    }
    
    const { id } = validation.data;
    
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true
          }
        },
        reviews: {
          where: { isActive: true },
          include: {
            user: {
              select: {
                name: true,
                profilePhoto: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });
    
    if (!product || !product.isActive) {
      return NextResponse.json(
        {
          success: false,
          error: 'Producto no encontrado'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product
    });

  } catch (error) {
    console.error('Error en GET /api/products/[id]:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al obtener producto',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Actualizar producto
 *     description: Actualiza los datos de un producto existente (requiere autenticación)
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto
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
 *               basePrice:
 *                 type: number
 *               stock:
 *                 type: integer
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Producto actualizado exitosamente
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Producto no encontrado
 *       500:
 *         description: Error interno del servidor
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const validation = productIdSchema.safeParse(resolvedParams);
    
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'ID de producto inválido' },
        { status: 400 }
      );
    }
    
    const { id } = validation.data;
    const body = await request.json();
    const dataValidation = productUpdateSchema.safeParse(body);
    
    if (!dataValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Datos inválidos',
          details: dataValidation.error.issues
        },
        { status: 400 }
      );
    }
    
    // Verificar que existe
    const exists = await prisma.product.findUnique({
      where: { id }
    });
    
    if (!exists) {
      return NextResponse.json(
        { success: false, error: 'Producto no encontrado' },
        { status: 404 }
      );
    }
    
    // Si se está cambiando la categoría, verificar que existe
    if (dataValidation.data.categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: dataValidation.data.categoryId }
      });
      
      if (!category) {
        return NextResponse.json(
          { success: false, error: 'Categoría no encontrada' },
          { status: 404 }
        );
      }
    }
    
    const product = await prisma.product.update({
      where: { id },
      data: dataValidation.data,
      include: {
        category: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: product
    });

  } catch (error) {
    console.error('Error en PUT /api/products/[id]:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al actualizar producto',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Eliminar producto
 *     description: Elimina un producto del sistema (requiere autenticación de administrador)
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Producto eliminado exitosamente
 *       404:
 *         description: Producto no encontrado
 *       500:
 *         description: Error interno del servidor
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const validation = productIdSchema.safeParse(resolvedParams);
    
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'ID de producto inválido' },
        { status: 400 }
      );
    }
    
    const { id } = validation.data;
    
    // Verificar que existe
    const exists = await prisma.product.findUnique({
      where: { id }
    });
    
    if (!exists) {
      return NextResponse.json(
        { success: false, error: 'Producto no encontrado' },
        { status: 404 }
      );
    }
    
    // Soft delete (marcar como inactivo)
    await prisma.product.update({
      where: { id },
      data: { isActive: false }
    });

    return NextResponse.json({
      success: true,
      message: 'Producto eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error en DELETE /api/products/[id]:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al eliminar producto',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

