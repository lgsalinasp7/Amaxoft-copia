import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { validateQuery, validateBody } from "@/middleware/validation";
import { logDataChange } from "@/middleware/audit";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { accountReceivableService } from "@/services/accountReceivableService";
import { CxCStatus } from "@prisma/client";

// Esquemas de validación
const getCxCsQuerySchema = z.object({
  userId: z.string().optional(),
  status: z.nativeEnum(CxCStatus).optional(),
  membershipId: z.string().optional(),
  dateFrom: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  dateTo: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  dueDateFrom: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  dueDateTo: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  page: z
    .string()
    .transform((val) => parseInt(val) || 1)
    .optional(),
  limit: z
    .string()
    .transform((val) => parseInt(val) || 10)
    .optional(),
});

const createCxCSchema = z.object({
  userId: z.string().min(1),
  membershipId: z.string().min(1),
  amount: z.number().min(0),
  dueDate: z.string().transform((val) => new Date(val)),
  orderId: z.string().optional(),
  notes: z.string().optional(),
});

/**
 * @swagger
 * /api/accounts-receivable:
 *   get:
 *     summary: Listar Cuentas por Cobrar
 *     description: Obtiene una lista paginada de cuentas por cobrar con filtros opcionales
 *     tags: [Cuentas por Cobrar]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filtrar por ID de usuario
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, PAID, VERIFIED, CANCELLED]
 *         description: Filtrar por estado de la CxC
 *       - in: query
 *         name: membershipId
 *         schema:
 *           type: string
 *         description: Filtrar por ID de membresía
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar desde fecha de generación
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar hasta fecha de generación
 *       - in: query
 *         name: dueDateFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar desde fecha de vencimiento
 *       - in: query
 *         name: dueDateTo
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar hasta fecha de vencimiento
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
 *         description: Lista de CxC obtenida exitosamente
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
 *                     cxCs:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/AccountReceivable'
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
// GET /api/accounts-receivable - Listar Cuentas por Cobrar
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: [
        "USST",
        "USPR",
        "USPL",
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

    // Validación de query parameters
    const queryResult = await validateQuery(request, getCxCsQuerySchema);
    if (!queryResult.success) {
      return queryResult.response!;
    }

    const filters = queryResult.data!;
    const cxCs = await accountReceivableService.getCxCs(filters);

    return NextResponse.json({
      success: true,
      data: cxCs,
    });
  } catch (error) {
    console.error("Error en GET /api/accounts-receivable:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/accounts-receivable:
 *   post:
 *     summary: Crear Cuenta por Cobrar
 *     description: Crea una nueva cuenta por cobrar en el sistema
 *     tags: [Cuentas por Cobrar]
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
 *               - membershipId
 *               - amount
 *               - dueDate
 *             properties:
 *               userId:
 *                 type: string
 *                 example: "user123"
 *               membershipId:
 *                 type: string
 *                 example: "mem456"
 *               amount:
 *                 type: number
 *                 minimum: 0
 *                 example: 50000
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-02-15T00:00:00Z"
 *               orderId:
 *                 type: string
 *                 example: "order789"
 *               notes:
 *                 type: string
 *                 example: "Cargo mensual de membresía"
 *     responses:
 *       201:
 *         description: CxC creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/AccountReceivable'
 *                 message:
 *                   type: string
 *                   example: "Cuenta por Cobrar creada exitosamente"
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
// POST /api/accounts-receivable - Crear CxC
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
    const bodyResult = await validateBody(request, createCxCSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const cxCData = bodyResult.data!;

    // Crear CxC
    const cxC = await accountReceivableService.createCxC(cxCData);

    // Log de auditoría
    await logDataChange(request, authResult.context!, "AccountReceivable", cxC.id, "CREATE", null, {
      consecutiveNumber: cxC.consecutiveNumber,
      userId: cxC.userId,
      amount: cxC.amount,
    });

    return NextResponse.json(
      {
        success: true,
        data: cxC,
        message: "Cuenta por Cobrar creada exitosamente",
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

    console.error("Error en POST /api/accounts-receivable:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error interno del servidor",
      },
      { status: 500 }
    );
  }
}
