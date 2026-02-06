import { z } from "zod";
import { createApiHandlerWithParams } from "@/lib/api-handler";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { logDataChange } from "@/lib/middleware-modules/audit";
import { quotationService } from "@/services/quotationService";
import { QuotationStatus } from "@prisma/client";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { createError, ErrorCode } from "@/lib/errors";

// Esquemas de validación
const quotationIdParamsSchema = z.object({
  id: z.string().min(1),
});

const updateQuotationSchema = z.object({
  status: z.nativeEnum(QuotationStatus).optional(),
  dismissalReason: z.string().optional(),
  discountCodeId: z.string().optional(),
});

/**
 * @swagger
 * /api/quotations/{id}:
 *   get:
 *     summary: Obtener cotización por ID
 *     description: Obtiene una cotización específica por su ID
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la cotización
 *     responses:
 *       200:
 *         description: Cotización obtenida exitosamente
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
 *                       example: "QUOT001"
 *                     status:
 *                       type: string
 *                       example: "PENDING"
 *       400:
 *         description: Parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Cotización no encontrada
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
export const GET = createApiHandlerWithParams(
  {
    action: "obtener_cotizacion_por_id",
    auth: {
      required: true,
      roles: ROLE_GROUPS.AUTHENTICATED,
      allowSelfAccess: true,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    paramsSchema: quotationIdParamsSchema,
  },
  async ({ params, logger }) => {
    const { id } = params;
    logger.info({ quotationId: id }, "Fetching quotation by ID");

    const quotation = await quotationService.getQuotationById(id);

    if (!quotation) {
      throw createError.notFound("Cotización no encontrada", ErrorCode.NOT_FOUND);
    }

    return quotation;
  }
);

/**
 * @swagger
 * /api/quotations/{id}:
 *   put:
 *     summary: Actualizar cotización
 *     description: Actualiza una cotización existente por su ID
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la cotización
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [OPEN, PENDING, APPROVED, REJECTED, EXPIRED, CANCELLED]
 *                 description: Estado de la cotización
 *               dismissalReason:
 *                 type: string
 *                 description: Razón de rechazo o cancelación
 *               discountCodeId:
 *                 type: string
 *                 description: ID del código de descuento a aplicar
 *     responses:
 *       200:
 *         description: Cotización actualizada exitosamente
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
 *                       example: "QUOT001"
 *                     status:
 *                       type: string
 *                       example: "APPROVED"
 *                 message:
 *                   type: string
 *                   example: Cotización actualizada exitosamente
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
 *       404:
 *         description: Cotización no encontrada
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
export const PUT = createApiHandlerWithParams(
  {
    action: "actualizar_cotizacion",
    auth: {
      required: true,
      roles: ROLE_GROUPS.STAFF,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    paramsSchema: quotationIdParamsSchema,
    bodySchema: updateQuotationSchema,
  },
  async ({ params, body, user, authContext, request, logger }) => {
    const { id } = params;
    logger.info({ quotationId: id, userId: user?.id }, "Updating quotation");

    // Obtener cotización actual para auditoría
    const currentQuotation = await quotationService.getQuotationById(id);
    if (!currentQuotation) {
      throw createError.notFound("Cotización no encontrada", ErrorCode.NOT_FOUND);
    }

    // Actualizar cotización
    const updatedQuotation = await quotationService.updateQuotation(id, body, user!.id);

    // Log de auditoría
    if (authContext) {
      await logDataChange(
        request,
        authContext,
        "Quotation",
        id,
        "UPDATE",
        currentQuotation,
        updatedQuotation
      );
    }

    return {
      ...updatedQuotation,
      _meta: { message: "Cotización actualizada exitosamente" },
    };
  }
);

/**
 * @swagger
 * /api/quotations/{id}:
 *   delete:
 *     summary: Eliminar cotización (soft delete)
 *     description: Desactiva una cotización existente por su ID (soft delete)
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la cotización
 *     responses:
 *       200:
 *         description: Cotización desactivada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Cotización desactivada exitosamente
 *       400:
 *         description: Parámetros inválidos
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
 *       404:
 *         description: Cotización no encontrada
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
export const DELETE = createApiHandlerWithParams(
  {
    action: "eliminar_cotizacion",
    auth: {
      required: true,
      roles: ROLE_GROUPS.SENIOR_MANAGEMENT,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.CRITICAL,
    paramsSchema: quotationIdParamsSchema,
  },
  async ({ params, user, authContext, request, logger }) => {
    const { id } = params;
    logger.info({ quotationId: id, userId: user?.id }, "Deleting quotation (soft delete)");

    // Obtener cotización actual para auditoría
    const currentQuotation = await quotationService.getQuotationById(id);
    if (!currentQuotation) {
      throw createError.notFound("Cotización no encontrada", ErrorCode.NOT_FOUND);
    }

    // Eliminar cotización (soft delete)
    await quotationService.deleteQuotation(id, user!.id);

    // Log de auditoría
    if (authContext) {
      await logDataChange(request, authContext, "Quotation", id, "DELETE", currentQuotation, {
        status: "DELETED",
        deletedAt: new Date().toISOString(),
      });
    }

    return {
      _meta: { message: "Cotización desactivada exitosamente" },
    };
  }
);
