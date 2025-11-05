import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const membershipIdSchema = z.object({
  id: z.string().min(1)
});

const membershipUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  price: z.number().positive().optional(),
  period: z.string().min(1).optional(),
  discount: z.number().min(0).max(100).optional(),
  features: z.array(z.string()).optional(),
  color: z.string().optional(),
  bgGradient: z.string().optional(),
  popular: z.boolean().optional(),
  imageThumbnail: z.string().optional(),
  modalTitle: z.string().optional(),
  modalDescription: z.string().optional(),
  modalDetailedFeatures: z.string().optional(),
  modalBenefits: z.string().optional(),
  modalImage: z.string().optional(),
  isActive: z.boolean().optional(),
});

/**
 * @swagger
 * /api/memberships/{id}:
 *   get:
 *     summary: Obtener membresía por ID
 *     description: Obtiene los detalles completos de una membresía específica
 *     tags: [Membresías]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la membresía
 *     responses:
 *       200:
 *         description: Membresía obtenida exitosamente
 *       404:
 *         description: Membresía no encontrada
 *       500:
 *         description: Error interno del servidor
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const validation = membershipIdSchema.safeParse(resolvedParams);
    
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'ID de membresía inválido' },
        { status: 400 }
      );
    }
    
    const { id } = validation.data;
    
    const membership = await prisma.membership.findUnique({
      where: { id }
    });
    
    if (!membership) {
      return NextResponse.json(
        { success: false, error: 'Membresía no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: membership
    });

  } catch (error) {
    console.error('Error en GET /api/memberships/[id]:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al obtener membresía',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/memberships/{id}:
 *   put:
 *     summary: Actualizar membresía
 *     description: Actualiza los datos de una membresía existente (requiere autenticación)
 *     tags: [Membresías]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la membresía
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               period:
 *                 type: string
 *               discount:
 *                 type: number
 *               features:
 *                 type: array
 *                 items:
 *                   type: string
 *               popular:
 *                 type: boolean
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Membresía actualizada exitosamente
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Membresía no encontrada
 *       500:
 *         description: Error interno del servidor
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const validation = membershipIdSchema.safeParse(resolvedParams);
    
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'ID de membresía inválido' },
        { status: 400 }
      );
    }
    
    const { id } = validation.data;
    const body = await request.json();
    const dataValidation = membershipUpdateSchema.safeParse(body);
    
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
    const exists = await prisma.membership.findUnique({
      where: { id }
    });
    
    if (!exists) {
      return NextResponse.json(
        { success: false, error: 'Membresía no encontrada' },
        { status: 404 }
      );
    }
    
    const membership = await prisma.membership.update({
      where: { id },
      data: dataValidation.data
    });

    return NextResponse.json({
      success: true,
      data: membership
    });

  } catch (error) {
    console.error('Error en PUT /api/memberships/[id]:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al actualizar membresía',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/memberships/{id}:
 *   delete:
 *     summary: Eliminar membresía
 *     description: Elimina una membresía del sistema (requiere autenticación de administrador)
 *     tags: [Membresías]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la membresía
 *     responses:
 *       200:
 *         description: Membresía eliminada exitosamente
 *       404:
 *         description: Membresía no encontrada
 *       500:
 *         description: Error interno del servidor
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const validation = membershipIdSchema.safeParse(resolvedParams);
    
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'ID de membresía inválido' },
        { status: 400 }
      );
    }
    
    const { id } = validation.data;
    
    // Verificar que existe
    const exists = await prisma.membership.findUnique({
      where: { id }
    });
    
    if (!exists) {
      return NextResponse.json(
        { success: false, error: 'Membresía no encontrada' },
        { status: 404 }
      );
    }
    
    // Soft delete (marcar como inactiva)
    await prisma.membership.update({
      where: { id },
      data: { isActive: false }
    });

    return NextResponse.json({
      success: true,
      message: 'Membresía eliminada exitosamente'
    });

  } catch (error) {
    console.error('Error en DELETE /api/memberships/[id]:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al eliminar membresía',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

