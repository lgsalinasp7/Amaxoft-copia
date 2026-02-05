import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";

// Schema de validación para crear producto
const productSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  sku: z.string().min(1, "El SKU es requerido"),
  description: z.string().min(1, "La descripción es requerida"),
  categoryId: z.string().min(1, "La categoría es requerida"),
  basePrice: z.number().positive("El precio debe ser positivo"),
  stock: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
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
  pdfEnabled: z.boolean().default(true),
  pdfType: z.string().optional(),
  pdfCanvaPages: z.string().optional(),
  pdfSections: z.string().optional(),
});

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Obtener productos disponibles
 *     description: Lista todos los productos activos del sistema (endpoint público para landing page y catálogo)
 *     tags: [Productos]
 *     parameters:
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *         description: Filtrar por categoría
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar por nombre o descripción
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Precio mínimo
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Precio máximo
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 12
 *         description: Elementos por página
 *     responses:
 *       200:
 *         description: Lista de productos obtenida exitosamente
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
 *                     products:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           name:
 *                             type: string
 *                           description:
 *                             type: string
 *                           price:
 *                             type: number
 *                           sku:
 *                             type: string
 *                           images:
 *                             type: string
 *                           stock:
 *                             type: integer
 *                           category:
 *                             type: object
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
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
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const includeInactive = searchParams.get("includeInactive") === "true";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    // Solo filtrar por isActive si no se solicita incluir inactivos
    if (!includeInactive) {
      where.isActive = true;
    }

    // Filtros
    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
      ];
    }

    if (minPrice || maxPrice) {
      where.price = {} as Record<string, unknown>;
      if (minPrice) (where.price as Record<string, unknown>).gte = parseFloat(minPrice);
      if (maxPrice) (where.price as Record<string, unknown>).lte = parseFloat(maxPrice);
    }

    // Obtener total para paginación
    const total = await prisma.product.count({ where });

    // Obtener productos
    const products = await prisma.product.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: [{ createdAt: "desc" }],
      skip,
      take: limit,
    });

    return NextResponse.json({
      success: true,
      data: {
        products,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Crear nuevo producto
 *     description: Crea un nuevo producto en el sistema (requiere autenticación de administrador)
 *     tags: [Productos]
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
 *               - sku
 *               - description
 *               - categoryId
 *               - basePrice
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Sistema de Recursos Humanos"
 *               sku:
 *                 type: string
 *                 example: "RRHH-2024"
 *               description:
 *                 type: string
 *                 example: "Gestión completa de recursos humanos"
 *               categoryId:
 *                 type: string
 *                 example: "cm2xxx..."
 *               basePrice:
 *                 type: number
 *                 example: 280000
 *               stock:
 *                 type: integer
 *                 example: 50
 *               isActive:
 *                 type: boolean
 *                 example: true
 *               imageThumbnail:
 *                 type: string
 *                 example: "/optimized/adminProduct_md.webp"
 *               cardFeatures:
 *                 type: string
 *                 example: "[\"Feature 1\", \"Feature 2\"]"
 *               primaryColor:
 *                 type: string
 *                 example: "#16a34a"
 *               gradientStart:
 *                 type: string
 *                 example: "from-green-500"
 *               gradientEnd:
 *                 type: string
 *                 example: "to-green-700"
 *               cardBackgroundStyle:
 *                 type: string
 *                 example: "from-green-500/20 to-green-700/10"
 *               modalTitle:
 *                 type: string
 *               modalDescription:
 *                 type: string
 *               modalDetailedFeatures:
 *                 type: string
 *               modalBenefits:
 *                 type: string
 *               modalImageLarge:
 *                 type: string
 *               modalImageGallery:
 *                 type: string
 *               pdfEnabled:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Producto creado exitosamente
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
    const validation = productSchema.safeParse(body);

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

    // Verificar que la categoría existe
    const category = await prisma.category.findUnique({
      where: { id: validation.data.categoryId },
    });

    if (!category) {
      throw createError.notFound("Categoría", ErrorCode.RESOURCE_NOT_FOUND);
    }

    // Preparar datos para crear el producto
    const productData: z.infer<typeof productSchema> & { images?: string } = { ...validation.data };

    // Sincronizar imageThumbnail con images (legacy) para compatibilidad
    // Si se proporciona imageThumbnail pero no images, copiar a images
    if (productData.imageThumbnail && !productData.images) {
      productData.images = productData.imageThumbnail;
    }

    const product = await prisma.product.create({
      data: productData,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: product,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
