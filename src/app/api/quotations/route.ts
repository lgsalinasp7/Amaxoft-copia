import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { withAuth } from "@/lib/middleware-modules/auth";
import { validateQuery, validateBody } from "@/lib/middleware-modules/validation";
import { logDataChange } from "@/lib/middleware-modules/audit";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { quotationService } from "@/services/quotationService";
import { QuotationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// Esquemas de validación
const getQuotationsQuerySchema = z.object({
  userId: z.string().optional(),
  status: z.nativeEnum(QuotationStatus).optional(),
  membershipId: z.string().optional(),
  contractPlanId: z.string().optional(),
  advisorId: z.string().optional(),
  search: z.string().optional(),
  dateFrom: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  dateTo: z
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

const createQuotationSchema = z
  .object({
    userId: z.string().min(1),
    membershipId: z.string().min(1).optional(),
    contractPlanId: z.string().min(1).optional(),
    products: z
      .array(
        z.object({
          productId: z.string().min(1),
          quantity: z.number().min(1),
          unitPrice: z.number().min(0),
        })
      )
      .min(0), // Permitir array vacío (se validará condicionalmente)
    services: z
      .array(
        z.object({
          serviceId: z.string().min(1),
          quantity: z.number().min(1),
          unitPrice: z.number().min(0),
        })
      )
      .optional(), // Servicios opcionales
    clientName: z.string().min(1),
    clientEmail: z.string().email(),
    clientPhone: z.string().min(1),
    clientCompany: z.string().optional(),
    discountCodeId: z.string().optional(),
    temporaryEmail: z.string().optional().nullable(),
    temporaryPhone: z.string().optional().nullable(),
  })
  .refine(
    (data) => {
      // Si no hay membershipId, debe haber al menos un producto (servicio)
      if (!data.membershipId) {
        return data.products.length >= 1;
      }
      // Si hay membershipId, contractPlanId es requerido
      // Los productos/servicios son opcionales cuando hay membresía
      if (data.membershipId && !data.contractPlanId) {
        return false;
      }
      return true;
    },
    {
      message:
        "Si no hay membresía, se requieren servicios. Si hay membresía, se requiere plan de contrato (servicios son opcionales).",
    }
  );

/**
 * @swagger
 * /api/quotations:
 *   get:
 *     summary: Listar cotizaciones
 *     description: Obtiene una lista paginada de cotizaciones con filtros opcionales
 *     tags: [Cotizaciones]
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
 *           enum: [PENDING, APPROVED, REJECTED, EXPIRED]
 *         description: Filtrar por estado de cotización
 *       - in: query
 *         name: membershipId
 *         schema:
 *           type: string
 *         description: Filtrar por ID de membresía
 *       - in: query
 *         name: contractPlanId
 *         schema:
 *           type: string
 *         description: Filtrar por ID de plan de contrato
 *       - in: query
 *         name: advisorId
 *         schema:
 *           type: string
 *         description: Filtrar por ID de asesor
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar por nombre de cliente o email
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar desde fecha
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar hasta fecha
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
 *         description: Lista de cotizaciones obtenida exitosamente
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
 *                     quotations:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Quotation'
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
 *   post:
 *     summary: Crear cotización
 *     description: Crea una nueva cotización en el sistema
 *     tags: [Cotizaciones]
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
 *               - contractPlanId
 *               - products
 *               - clientName
 *               - clientEmail
 *               - clientPhone
 *             properties:
 *               userId:
 *                 type: string
 *                 example: "user123"
 *               membershipId:
 *                 type: string
 *                 example: "mem456"
 *               contractPlanId:
 *                 type: string
 *                 example: "plan789"
 *               products:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId:
 *                       type: string
 *                       example: "prod123"
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *                       example: 2
 *                     unitPrice:
 *                       type: number
 *                       minimum: 0
 *                       example: 100.50
 *                 example: [{"productId": "prod123", "quantity": 2, "unitPrice": 100.50}]
 *               clientName:
 *                 type: string
 *                 example: "Juan Pérez"
 *               clientEmail:
 *                 type: string
 *                 format: email
 *                 example: "juan@empresa.com"
 *               clientPhone:
 *                 type: string
 *                 example: "+57 300 123 4567"
 *               clientCompany:
 *                 type: string
 *                 example: "Empresa S.A.S"
 *               discountCodeId:
 *                 type: string
 *                 example: "discount123"
 *     responses:
 *       201:
 *         description: Cotización creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Quotation'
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
// GET /api/quotations - Listar cotizaciones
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
    const queryResult = await validateQuery(request, getQuotationsQuerySchema);
    if (!queryResult.success) {
      return queryResult.response!;
    }

    const filters = queryResult.data!;
    const user = authResult.context!.user;

    // Si es un asesor, filtrar automáticamente por sus cotizaciones asignadas + disponibles
    if (["ASIN", "ASEX"].includes(user.role)) {
      // Buscar el perfil de asesor del usuario
      const advisor = await prisma.advisor.findFirst({
        where: { userId: user.id },
      });

      if (advisor) {
        // Los asesores ven:
        // 1. Cotizaciones asignadas a ellos
        // 2. Cotizaciones disponibles (OPEN) para tomar
        filters.advisorId = advisor.id;
        // Si no hay filtro de estado, mostrar asignadas + disponibles
        if (!filters.status) {
          // Modificar el filtro para incluir OPEN y ASSIGNED
          // Esto se manejará en el servicio
        }
      }
    }

    const quotations = await quotationService.getQuotations(filters, user);

    return NextResponse.json({
      success: true,
      data: quotations,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/quotations - Crear cotización
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.CREATE);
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

    // Validación del body
    const bodyResult = await validateBody(request, createQuotationSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const quotationData = {
      ...bodyResult.data!,
      clientCompany: bodyResult.data!.clientCompany || "",
    };

    // Crear cotización
    const quotation = await quotationService.createQuotation(quotationData);

    // Log de auditoría
    await logDataChange(request, authResult.context!, "Quotation", quotation.id, "CREATE", null, {
      consecutiveNumber: quotation.consecutiveNumber,
      clientName: quotation.clientName,
      finalTotal: quotation.finalTotal,
    });

    return NextResponse.json(
      {
        success: true,
        data: quotation,
        message: "Cotización creada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
