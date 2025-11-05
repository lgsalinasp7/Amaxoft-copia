import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { validateQuery, validateBody } from "@/middleware/validation";
import { logDataChange } from "@/middleware/audit";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { discountCodeService } from "@/services/discountCodeService";
import { DiscountType } from "@prisma/client";

// Esquemas de validación
const getDiscountCodesQuerySchema = z.object({
  isActive: z
    .string()
    .transform((val) => val === "true")
    .optional(),
  validFrom: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  validUntil: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  createdBy: z.string().optional(),
  search: z.string().optional(),
  page: z
    .string()
    .transform((val) => parseInt(val) || 1)
    .optional(),
  limit: z
    .string()
    .transform((val) => parseInt(val) || 10)
    .optional(),
});

const createDiscountCodeSchema = z.object({
  code: z.string().min(1).max(20),
  description: z.string().optional(),
  discountType: z.nativeEnum(DiscountType),
  discountValue: z.number().min(0),
  validFrom: z.string().transform((val) => new Date(val)),
  validUntil: z.string().transform((val) => new Date(val)),
  usageLimit: z.number().min(1).optional(),
  financialApproval: z.string().optional(),
});

/**
 * @swagger
 * /api/discount-codes:
 *   get:
 *     summary: Listar Códigos de Descuento
 *     description: Obtiene una lista paginada de códigos de descuento con filtros opcionales
 *     tags: [Códigos de Descuento]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo
 *       - in: query
 *         name: validFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar desde fecha de validez
 *       - in: query
 *         name: validUntil
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar hasta fecha de validez
 *       - in: query
 *         name: createdBy
 *         schema:
 *           type: string
 *         description: Filtrar por ID del creador
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar por código o descripción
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
 *           default: 10
 *         description: Elementos por página
 *     responses:
 *       200:
 *         description: Lista de códigos de descuento obtenida exitosamente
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
 *                     discountCodes:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/DiscountCode'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *       401:
 *         description: No autorizado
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
// GET /api/discount-codes - Listar códigos de descuento
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Validación de query parameters
    const queryResult = await validateQuery(request, getDiscountCodesQuerySchema);
    if (!queryResult.success) {
      return queryResult.response!;
    }

    const filters = queryResult.data!;
    const discountCodes = await discountCodeService.getDiscountCodes(filters);

    return NextResponse.json({
      success: true,
      data: discountCodes,
    });
  } catch (error) {
    console.error("Error en GET /api/discount-codes:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/discount-codes:
 *   post:
 *     summary: Crear Código de Descuento
 *     description: Crea un nuevo código de descuento en el sistema
 *     tags: [Códigos de Descuento]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - discountType
 *               - discountValue
 *               - validFrom
 *               - validUntil
 *             properties:
 *               code:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 20
 *                 example: "PROMO2024"
 *               description:
 *                 type: string
 *                 example: "Descuento especial para clientes nuevos"
 *               discountType:
 *                 type: string
 *                 enum: [PERCENTAGE, FIXED_AMOUNT]
 *                 example: "PERCENTAGE"
 *               discountValue:
 *                 type: number
 *                 minimum: 0
 *                 example: 15
 *               validFrom:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-01-01T00:00:00Z"
 *               validUntil:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-12-31T23:59:59Z"
 *               usageLimit:
 *                 type: number
 *                 minimum: 1
 *                 example: 100
 *               financialApproval:
 *                 type: string
 *                 example: "Aprobado por director financiero"
 *     responses:
 *       201:
 *         description: Código de descuento creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/DiscountCode'
 *                 message:
 *                   type: string
 *                   example: "Código de descuento creado exitosamente"
 *       400:
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado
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
// POST /api/discount-codes - Crear código de descuento
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.CREATE);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Validación del body
    const bodyResult = await validateBody(request, createDiscountCodeSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const discountCodeData = bodyResult.data!;

    // Crear código de descuento
    const discountCode = await discountCodeService.createDiscountCode({
      ...discountCodeData,
      createdBy: authResult.context!.user.id,
      authorizedBy: authResult.context!.user.id,
    });

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      "DiscountCode",
      discountCode.id,
      "CREATE",
      null,
      {
        code: discountCode.code,
        discountType: discountCode.discountType,
        discountValue: discountCode.discountValue,
      }
    );

    return NextResponse.json(
      {
        success: true,
        data: discountCode,
        message: "Código de descuento creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: error.issues,
        },
        { status: 400 }
      );
    }

    console.error("Error en POST /api/discount-codes:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error interno del servidor",
      },
      { status: 500 }
    );
  }
}
