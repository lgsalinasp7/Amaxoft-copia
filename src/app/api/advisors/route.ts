import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { validateQuery, validateBody } from "@/middleware/validation";
import { logDataChange } from "@/middleware/audit";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { advisorService } from "@/services/advisorService";
import { AdvisorType } from "@prisma/client";

// Esquemas de validación
const getAdvisorsQuerySchema = z.object({
  advisorType: z.nativeEnum(AdvisorType).optional(),
  region: z.string().optional(),
  isActive: z
    .string()
    .transform((val) => val === "true")
    .optional(),
  specialization: z.string().optional(),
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

const createAdvisorSchema = z.object({
  userId: z.string().min(1),
  advisorType: z.nativeEnum(AdvisorType),
  specialization: z.array(z.string()).min(1),
  region: z.string().optional(),
  territory: z.array(z.string()).min(1),
  commissionRate: z.number().min(0).max(100).optional(),
  hireDate: z.string().transform((val) => new Date(val)),
  notes: z.string().optional(),
});

/**
 * @swagger
 * /api/advisors:
 *   get:
 *     summary: Listar Asesores
 *     description: Obtiene una lista paginada de asesores con filtros opcionales
 *     tags: [Asesores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: advisorType
 *         schema:
 *           type: string
 *           enum: [INTERNAL, EXTERNAL]
 *         description: Filtrar por tipo de asesor
 *       - in: query
 *         name: region
 *         schema:
 *           type: string
 *         description: Filtrar por región
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo
 *       - in: query
 *         name: specialization
 *         schema:
 *           type: string
 *         description: Filtrar por especialización
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar por nombre o ID personalizado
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
 *         description: Lista de asesores obtenida exitosamente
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
 *                     advisors:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Advisor'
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
// GET /api/advisors - Listar asesores
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Validación de query parameters
    const queryResult = await validateQuery(request, getAdvisorsQuerySchema);
    if (!queryResult.success) {
      return queryResult.response!;
    }

    const filters = queryResult.data!;
    const advisors = await advisorService.getAdvisors(filters);

    return NextResponse.json({
      success: true,
      data: advisors,
    });
  } catch (error) {
    console.error("Error en GET /api/advisors:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/advisors:
 *   post:
 *     summary: Crear Asesor
 *     description: Crea un nuevo asesor en el sistema
 *     tags: [Asesores]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - advisorType
 *               - specialization
 *               - territory
 *               - hireDate
 *             properties:
 *               userId:
 *                 type: string
 *                 example: "user123"
 *               advisorType:
 *                 type: string
 *                 enum: [INTERNAL, EXTERNAL]
 *                 example: "INTERNAL"
 *               specialization:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Software", "Consultoría"]
 *               region:
 *                 type: string
 *                 example: "Costa Caribe"
 *               territory:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Cartagena", "Barranquilla"]
 *               commissionRate:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 100
 *                 example: 10
 *               hireDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-01-15T00:00:00Z"
 *               notes:
 *                 type: string
 *                 example: "Asesor especializado en ventas empresariales"
 *     responses:
 *       201:
 *         description: Asesor creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Advisor'
 *                 message:
 *                   type: string
 *                   example: "Asesor creado exitosamente"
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
// POST /api/advisors - Crear asesor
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
    const bodyResult = await validateBody(request, createAdvisorSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const advisorData = bodyResult.data!;

    // Crear asesor
    const advisor = await advisorService.createAdvisor(advisorData);

    // Log de auditoría
    await logDataChange(request, authResult.context!, "Advisor", advisor.id, "CREATE", null, {
      customId: advisor.customId,
      advisorType: advisor.advisorType,
      specialization: advisor.specialization,
    });

    return NextResponse.json(
      {
        success: true,
        data: advisor,
        message: "Asesor creado exitosamente",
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

    console.error("Error en POST /api/advisors:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error interno del servidor",
      },
      { status: 500 }
    );
  }
}
