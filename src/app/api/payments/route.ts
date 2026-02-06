import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logDataChange } from "@/lib/middleware-modules/audit";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { createApiHandler } from "@/lib/api-handler";
import { handleApiError } from "@/lib/error-handler";
import { paymentService } from "@/services/paymentService";
import { PaymentStatus, PaymentProvider, PaymentMethod } from "@prisma/client";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { listQuerySchema } from "@/lib/validations/common-schemas";

// Esquemas de validación
const getPaymentsQuerySchema = listQuerySchema.extend({
  orderId: z.string().optional(),
  status: z.nativeEnum(PaymentStatus).optional(),
  provider: z.nativeEnum(PaymentProvider).optional(),
  userId: z.string().optional(),
  quotationId: z.string().optional(),
});

const createPaymentSchema = z.object({
  orderId: z.string().min(1),
  amount: z.number().min(0),
  currency: z.string().default("COP"),
  provider: z.nativeEnum(PaymentProvider),
  paymentMethod: z.nativeEnum(PaymentMethod),
  description: z.string().min(1),
  payerEmail: z.email(),
  payerIdentification: z.object({
    type: z.string(),
    number: z.string(),
  }),
  payerName: z.string().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

/**
 * @swagger
 * /api/payments:
 *   get:
 *     summary: Listar pagos
 *     description: Obtiene una lista paginada de pagos con filtros opcionales
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: orderId
 *         schema:
 *           type: string
 *         description: Filtrar por ID de orden
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, COMPLETED, FAILED, CANCELLED, REFUNDED]
 *         description: Filtrar por estado del pago
 *       - in: query
 *         name: provider
 *         schema:
 *           type: string
 *           enum: [MERCADO_PAGO, PAYU, STRIPE, MANUAL]
 *         description: Filtrar por proveedor de pago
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
 *         description: Lista de pagos obtenida exitosamente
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
 *                     payments:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "pay123"
 *                           orderId:
 *                             type: string
 *                             example: "order456"
 *                           amount:
 *                             type: number
 *                             example: 150000.50
 *                           currency:
 *                             type: string
 *                             example: "COP"
 *                           status:
 *                             type: string
 *                             enum: [PENDING, COMPLETED, FAILED, CANCELLED, REFUNDED]
 *                             example: "COMPLETED"
 *                           provider:
 *                             type: string
 *                             enum: [MERCADO_PAGO, PAYU, STRIPE, MANUAL]
 *                             example: "MERCADO_PAGO"
 *                           paymentMethod:
 *                             type: string
 *                             enum: [CREDIT_CARD, DEBIT_CARD, BANK_TRANSFER, PSE, CASH]
 *                             example: "CREDIT_CARD"
 *                           payerEmail:
 *                             type: string
 *                             format: email
 *                             example: "cliente@empresa.com"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                             example: "2024-01-15T10:30:00Z"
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
 *     summary: Crear pago
 *     description: Crea un nuevo pago en el sistema
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - orderId
 *               - amount
 *               - provider
 *               - paymentMethod
 *               - description
 *               - payerEmail
 *               - payerIdentification
 *             properties:
 *               orderId:
 *                 type: string
 *                 example: "order456"
 *               amount:
 *                 type: number
 *                 minimum: 0
 *                 example: 150000.50
 *               currency:
 *                 type: string
 *                 default: "COP"
 *                 example: "COP"
 *               provider:
 *                 type: string
 *                 enum: [MERCADO_PAGO, PAYU, STRIPE, MANUAL]
 *                 example: "MERCADO_PAGO"
 *               paymentMethod:
 *                 type: string
 *                 enum: [CREDIT_CARD, DEBIT_CARD, BANK_TRANSFER, PSE, CASH]
 *                 example: "CREDIT_CARD"
 *               description:
 *                 type: string
 *                 example: "Pago por servicios de software"
 *               payerEmail:
 *                 type: string
 *                 format: email
 *                 example: "cliente@empresa.com"
 *               payerIdentification:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                     example: "CC"
 *                   number:
 *                     type: string
 *                     example: "12345678"
 *               payerName:
 *                 type: string
 *                 example: "Juan Pérez"
 *               metadata:
 *                 type: object
 *                 example: {"reference": "REF001", "notes": "Pago especial"}
 *     responses:
 *       201:
 *         description: Pago creado exitosamente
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
 *                     id:
 *                       type: string
 *                       example: "pay123"
 *                     orderId:
 *                       type: string
 *                       example: "order456"
 *                     amount:
 *                       type: number
 *                       example: 150000.50
 *                     status:
 *                       type: string
 *                       example: "PENDING"
 *                     paymentUrl:
 *                       type: string
 *                       format: uri
 *                       example: "https://mercadopago.com/pay/pay123"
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
// GET /api/payments - Listar pagos
export const GET = createApiHandler(
  {
    action: "listar_pagos",
    auth: {
      required: true,
      roles: ROLE_GROUPS.AUTHENTICATED,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    querySchema: getPaymentsQuerySchema,
  },
  async ({ query: filters }) => {
    const payments = await paymentService.getPayments(filters);
    return payments;
  }
);

// POST /api/payments - Crear intención de pago
export const POST = createApiHandler(
  {
    action: "create_payment",
    auth: {
      required: true,
      roles: ROLE_GROUPS.AUTHENTICATED,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.PAYMENT,
    bodySchema: createPaymentSchema,
    csrf: true, // POST requiere CSRF
  },
  async ({ user: authUser, authContext, body: paymentData, request, logger }) => {
    if (!authUser) {
      throw new Error("Usuario no autenticado");
    }

    // Crear intención de pago
    const payment = await paymentService.createPayment(paymentData);

    // Log de auditoría
    if (authContext) {
      await logDataChange(
        request,
        authContext,
        "Payment",
        payment.id,
        "CREATE",
        null,
        {
          orderId: payment.orderId,
          amount: payment.amount,
          provider: payment.provider,
        }
      );
    }

    logger.info(
      { paymentId: payment.id, orderId: payment.orderId, amount: payment.amount },
      "Payment created successfully"
    );

    // Retornar objeto con metadata para status 201 y mensaje personalizado
    return {
      ...payment,
      _meta: {
        status: 201,
        message: "Intención de pago creada exitosamente",
      },
    };
  }
);
