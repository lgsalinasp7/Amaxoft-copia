import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { getPaginationParams, buildPaginatedResult } from "@/lib/prisma-optimizations";

const advertisementSchema = z.object({
  title: z.string().optional().default(""),
  description: z.string().optional().default(""),
  image: z.string().min(1, "La imagen es requerida"),
  icon: z.string().optional(),
  color: z.string().optional().default("#166099"),
  bgColor: z.string().optional(),
  features: z.array(z.string()).optional().default([]),
  displayOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
  imagePosition: z.string().optional().default("center center"),
  objectFit: z.string().optional().default("cover"),
});

/**
 * @swagger
 * /api/advertisements:
 *   get:
 *     summary: Listar anuncios/publicidades
 *     description: Obtiene todas las publicidades activas ordenadas por displayOrder. Soporta paginación opcional.
 *     tags: [Anuncios]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: includeInactive
 *         schema:
 *           type: string
 *           enum: ["true", "false"]
 *         description: Incluir publicidades inactivas
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Número de página (0 o vacío para listar todo)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Cantidad de registros por página
 *     responses:
 *       200:
 *         description: Lista de publicidades obtenida exitosamente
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
 *                       title:
 *                         type: string
 *                       description:
 *                         type: string
 *                       image:
 *                         type: string
 *                       icon:
 *                         type: string
 *                       color:
 *                         type: string
 *                       bgColor:
 *                         type: string
 *                       features:
 *                         type: array
 *                         items:
 *                           type: string
 *                       displayOrder:
 *                         type: integer
 *                       isActive:
 *                         type: boolean
 *                       imagePosition:
 *                         type: string
 *                       objectFit:
 *                         type: string
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   post:
 *     summary: Crear un nuevo anuncio/publicidad
 *     description: Crea una nueva publicidad con imagen, colores y características. Requiere autenticación de administrador.
 *     tags: [Anuncios]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               image:
 *                 type: string
 *                 description: URL de la imagen
 *               icon:
 *                 type: string
 *               color:
 *                 type: string
 *                 default: "#166099"
 *               bgColor:
 *                 type: string
 *               features:
 *                 type: array
 *                 items:
 *                   type: string
 *               displayOrder:
 *                 type: integer
 *                 default: 0
 *               isActive:
 *                 type: boolean
 *                 default: true
 *               imagePosition:
 *                 type: string
 *                 default: center center
 *               objectFit:
 *                 type: string
 *                 default: cover
 *     responses:
 *       201:
 *         description: Publicidad creada exitosamente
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
    const includeInactive = searchParams.get("includeInactive") === "true";
    const page = parseInt(searchParams.get("page") || "0");
    const limit = parseInt(searchParams.get("limit") || "0");

    const where = includeInactive ? {} : { isActive: true };

    // Si no se pide paginación explícita (page=0 o limit=0), retornar todo el listado
    if (page <= 0 || limit <= 0) {
      const advertisements = await prisma.advertisement.findMany({
        where,
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      });

      return NextResponse.json({
        success: true,
        data: advertisements,
      });
    }

    // Listado paginado
    const { skip, take } = getPaginationParams(page, limit);

    const [advertisements, total] = await Promise.all([
      prisma.advertisement.findMany({
        where,
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        skip,
        take,
      }),
      prisma.advertisement.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      ...buildPaginatedResult(advertisements, total, page, take),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST /api/advertisements
 * Crear una nueva publicidad
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = advertisementSchema.safeParse(body);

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

    const advertisement = await prisma.advertisement.create({
      data: validation.data,
    });

    return NextResponse.json(
      {
        success: true,
        data: advertisement,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
