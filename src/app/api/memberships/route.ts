import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Schema de validación para crear/actualizar membresía
const membershipSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  price: z.number().positive('El precio debe ser positivo'),
  period: z.string().min(1, 'El periodo es requerido'),
  discount: z.number().min(0).max(100).default(0),
  features: z.array(z.string()).min(1, 'Debe tener al menos una característica'),
  color: z.string().optional(),
  bgGradient: z.string().optional(),
  popular: z.boolean().default(false),
  imageThumbnail: z.string().optional(),
  modalTitle: z.string().optional(),
  modalDescription: z.string().optional(),
  modalDetailedFeatures: z.string().optional(),
  modalBenefits: z.string().optional(),
  modalImage: z.string().optional(),
});

/**
 * @swagger
 * /api/memberships:
 *   get:
 *     summary: Obtener membresías disponibles
 *     description: Lista todas las membresías activas del sistema (endpoint público para landing page)
 *     tags: [Membresías]
 *     parameters:
 *       - in: query
 *         name: popular
 *         schema:
 *           type: boolean
 *         description: Filtrar solo membresías populares
 *     responses:
 *       200:
 *         description: Lista de membresías obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       price:
 *                         type: number
 *                       period:
 *                         type: string
 *                       discount:
 *                         type: integer
 *                       features:
 *                         type: array
 *                         items:
 *                           type: string
 *                       color:
 *                         type: string
 *                       bgGradient:
 *                         type: string
 *                       popular:
 *                         type: boolean
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const popularFilter = searchParams.get('popular');
    
    const where: any = {
      isActive: true
    };
    
    // Filtrar solo membresías populares si se solicita
    if (popularFilter === 'true') {
      where.popular = true;
    }
    
    const memberships = await prisma.membership.findMany({
      where,
      select: {
        id: true,
        name: true,
        price: true,
        period: true,
        discount: true,
        features: true,
        color: true,
        bgGradient: true,
        popular: true,
        imageThumbnail: true,
        modalTitle: true,
        modalDescription: true,
        modalDetailedFeatures: true,
        modalBenefits: true,
        modalImage: true
      },
      orderBy: [
        { popular: 'desc' }, // Primero las populares
        { price: 'asc' }     // Luego por precio ascendente
      ]
    });

    // Convertir Decimal a string para serialización JSON
    const serializedMemberships = memberships.map(membership => ({
      ...membership,
      price: membership.price.toString() // Convertir Decimal a string
    }));

    return NextResponse.json({
      success: true,
      data: serializedMemberships
    });

  } catch (error) {
    console.error('Error en GET /api/memberships:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al obtener membresías',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/memberships:
 *   post:
 *     summary: Crear nueva membresía
 *     description: Crea una nueva membresía en el sistema (requiere autenticación de administrador)
 *     tags: [Membresías]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - period
 *               - features
 *             properties:
 *               name:
 *                 type: string
 *                 example: "DIAMOND"
 *               price:
 *                 type: number
 *                 example: 1800000
 *               period:
 *                 type: string
 *                 example: "COP/año"
 *               discount:
 *                 type: number
 *                 example: 15
 *               features:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Servidor dedicado", "Soporte 24/7"]
 *               color:
 *                 type: string
 *                 example: "#9333ea"
 *               bgGradient:
 *                 type: string
 *                 example: "from-purple-500 to-purple-700"
 *               popular:
 *                 type: boolean
 *                 example: false
 *               imageThumbnail:
 *                 type: string
 *                 example: "/memPro.png"
 *               modalTitle:
 *                 type: string
 *                 example: "Membresía DIAMOND"
 *               modalDescription:
 *                 type: string
 *                 example: "La solución más completa"
 *               modalDetailedFeatures:
 *                 type: string
 *                 example: "[\"Feature 1\", \"Feature 2\"]"
 *               modalBenefits:
 *                 type: string
 *                 example: "[\"Beneficio 1\", \"Beneficio 2\"]"
 *               modalImage:
 *                 type: string
 *                 example: "/memPro.png"
 *     responses:
 *       201:
 *         description: Membresía creada exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = membershipSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Datos inválidos',
          details: validation.error.issues
        },
        { status: 400 }
      );
    }
    
    const membership = await prisma.membership.create({
      data: {
        ...validation.data,
        isActive: true,
        // Valores por defecto para campos requeridos en Prisma
        color: validation.data.color || '#166099',
        bgGradient: validation.data.bgGradient || 'from-blue-500 to-blue-700'
      }
    });

    return NextResponse.json(
      {
        success: true,
        data: membership
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error en POST /api/memberships:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Error al crear membresía',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

