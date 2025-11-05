import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { validateQuery, validateBody } from "@/middleware/validation";
import { logDataChange } from "@/middleware/audit";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { invoiceService } from "@/services/invoiceService";
import { InvoiceStatus } from "@prisma/client";

// Esquemas de validación
const getInvoicesQuerySchema = z.object({
  userId: z.string().optional(),
  status: z.nativeEnum(InvoiceStatus).optional(),
  dateFrom: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  dateTo: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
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

const createInvoiceSchema = z.object({
  orderId: z.string().optional(),
  paymentId: z.string().optional(),
  userId: z.string().min(1),
  customer: z.object({
    identificationType: z.string(),
    identificationNumber: z.string(),
    name: z.string(),
    email: z.string().email(),
    address: z.string(),
    city: z.string(),
    department: z.string(),
    phone: z.string().optional(),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().optional(),
        description: z.string(),
        quantity: z.number().min(1),
        unitPrice: z.number().min(0),
        taxPercentage: z.number().min(0).max(100),
      })
    )
    .min(1),
  subtotal: z.number().min(0),
  taxAmount: z.number().min(0),
  total: z.number().min(0),
  notes: z.string().optional(),
});

/**
 * @swagger
 * /api/invoices:
 *   get:
 *     summary: Listar Facturas Electrónicas
 *     description: Obtiene una lista paginada de facturas electrónicas con filtros opcionales
 *     tags: [Facturas Electrónicas]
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
 *           enum: [DRAFT, APPROVED, REJECTED, PENDING_DIAN, CANCELLED]
 *         description: Filtrar por estado de la factura
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar desde fecha de emisión
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar hasta fecha de emisión
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar por número de factura o CUFE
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
 *         description: Lista de facturas obtenida exitosamente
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
 *                     invoices:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ElectronicInvoice'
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
// GET /api/invoices - Listar facturas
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
    const queryResult = await validateQuery(request, getInvoicesQuerySchema);
    if (!queryResult.success) {
      return queryResult.response!;
    }

    const filters = queryResult.data!;
    const invoices = await invoiceService.getInvoices(filters);

    return NextResponse.json({
      success: true,
      data: invoices,
    });
  } catch (error) {
    console.error("Error en GET /api/invoices:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/invoices:
 *   post:
 *     summary: Crear Factura Electrónica
 *     description: Crea una nueva factura electrónica en el sistema
 *     tags: [Facturas Electrónicas]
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
 *               - customer
 *               - items
 *               - subtotal
 *               - taxAmount
 *               - total
 *             properties:
 *               orderId:
 *                 type: string
 *                 example: "order123"
 *               paymentId:
 *                 type: string
 *                 example: "pay456"
 *               userId:
 *                 type: string
 *                 example: "user789"
 *               customer:
 *                 type: object
 *                 required:
 *                   - identificationType
 *                   - identificationNumber
 *                   - name
 *                   - email
 *                   - address
 *                   - city
 *                   - department
 *                 properties:
 *                   identificationType:
 *                     type: string
 *                     example: "CC"
 *                   identificationNumber:
 *                     type: string
 *                     example: "12345678"
 *                   name:
 *                     type: string
 *                     example: "Juan Pérez"
 *                   email:
 *                     type: string
 *                     format: email
 *                     example: "juan@empresa.com"
 *                   address:
 *                     type: string
 *                     example: "Calle 123 #45-67"
 *                   city:
 *                     type: string
 *                     example: "Cartagena"
 *                   department:
 *                     type: string
 *                     example: "Bolívar"
 *                   phone:
 *                     type: string
 *                     example: "+57 300 123 4567"
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - description
 *                     - quantity
 *                     - unitPrice
 *                     - taxPercentage
 *                   properties:
 *                     productId:
 *                       type: string
 *                       example: "prod123"
 *                     description:
 *                       type: string
 *                       example: "Servicio de desarrollo de software"
 *                     quantity:
 *                       type: number
 *                       minimum: 1
 *                       example: 1
 *                     unitPrice:
 *                       type: number
 *                       minimum: 0
 *                       example: 1000000
 *                     taxPercentage:
 *                       type: number
 *                       minimum: 0
 *                       maximum: 100
 *                       example: 19
 *               subtotal:
 *                 type: number
 *                 minimum: 0
 *                 example: 1000000
 *               taxAmount:
 *                 type: number
 *                 minimum: 0
 *                 example: 190000
 *               total:
 *                 type: number
 *                 minimum: 0
 *                 example: 1190000
 *               notes:
 *                 type: string
 *                 example: "Gracias por su compra"
 *     responses:
 *       201:
 *         description: Factura creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ElectronicInvoice'
 *                 message:
 *                   type: string
 *                   example: "Factura electrónica creada exitosamente"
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
// POST /api/invoices - Crear factura electrónica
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
    const bodyResult = await validateBody(request, createInvoiceSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const invoiceData = bodyResult.data!;

    // Crear factura
    const invoice = await invoiceService.createInvoice(invoiceData);

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      "ElectronicInvoice",
      invoice.id,
      "CREATE",
      null,
      {
        invoiceNumber: invoice.invoiceNumber,
        cufe: invoice.cufe,
        total: invoice.payableAmount,
      }
    );

    return NextResponse.json(
      {
        success: true,
        data: invoice,
        message: "Factura electrónica creada exitosamente",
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

    console.error("Error en POST /api/invoices:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error interno del servidor",
      },
      { status: 500 }
    );
  }
}
