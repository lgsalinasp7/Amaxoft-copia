import { z } from "zod";
import { createApiHandlerWithParams } from "@/lib/api-handler";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { logDataChange } from "@/lib/middleware-modules/audit";
import { advisorService } from "@/services/advisorService";
import { AdvisorType } from "@prisma/client";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { createError, ErrorCode } from "@/lib/errors";

// Esquemas de validación
const advisorIdParamsSchema = z.object({
  id: z.string().min(1),
});

const updateAdvisorSchema = z.object({
  advisorType: z.nativeEnum(AdvisorType).optional(),
  specialization: z.array(z.string()).optional(),
  region: z.string().optional(),
  territory: z.array(z.string()).optional(),
  commissionRate: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
  isActive: z.boolean().optional(),
});

/**
 * @swagger
 * /api/advisors/{id}:
 *   get:
 *     summary: Obtener asesor por ID
 *     description: Obtiene un asesor específico por su ID
 *     tags: [Asesores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del asesor
 *     responses:
 *       200:
 *         description: Asesor obtenido exitosamente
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
 *         description: Asesor no encontrado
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
    action: "obtener_asesor_por_id",
    auth: {
      required: true,
      roles: ROLE_GROUPS.STAFF,
      allowSelfAccess: true,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    paramsSchema: advisorIdParamsSchema,
  },
  async ({ params, logger }) => {
    const { id } = params;
    logger.info({ advisorId: id }, "Fetching advisor by ID");

    const advisor = await advisorService.getAdvisorById(id);

    if (!advisor) {
      throw createError.notFound("Asesor no encontrado", ErrorCode.NOT_FOUND);
    }

    return advisor;
  }
);

/**
 * @swagger
 * /api/advisors/{id}:
 *   put:
 *     summary: Actualizar asesor
 *     description: Actualiza un asesor existente por su ID
 *     tags: [Asesores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del asesor
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               advisorType:
 *                 type: string
 *                 enum: [INTERNAL, EXTERNAL]
 *                 description: Tipo de asesor
 *               specialization:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Especializaciones del asesor
 *               region:
 *                 type: string
 *                 description: Región del asesor
 *               territory:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Territorio del asesor
 *               commissionRate:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 100
 *                 description: Tasa de comisión
 *               notes:
 *                 type: string
 *                 description: Notas adicionales
 *               isActive:
 *                 type: boolean
 *                 description: Estado activo del asesor
 *     responses:
 *       200:
 *         description: Asesor actualizado exitosamente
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
 *                   example: Asesor actualizado exitosamente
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
 *         description: Asesor no encontrado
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
    action: "actualizar_asesor",
    auth: {
      required: true,
      roles: ROLE_GROUPS.MANAGEMENT,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    paramsSchema: advisorIdParamsSchema,
    bodySchema: updateAdvisorSchema,
  },
  async ({ params, body, authContext, request, logger }) => {
    const { id } = params;
    logger.info({ advisorId: id }, "Updating advisor");

    // Obtener asesor actual para auditoría
    const currentAdvisor = await advisorService.getAdvisorById(id);
    if (!currentAdvisor) {
      throw createError.notFound("Asesor no encontrado", ErrorCode.NOT_FOUND);
    }

    // Actualizar asesor
    const updatedAdvisor = await advisorService.updateAdvisor(id, body);

    // Log de auditoría
    if (authContext) {
      await logDataChange(
        request,
        authContext,
        "Advisor",
        id,
        "UPDATE",
        currentAdvisor,
        updatedAdvisor
      );
    }

    return {
      ...updatedAdvisor,
      _meta: { message: "Asesor actualizado exitosamente" },
    };
  }
);

/**
 * @swagger
 * /api/advisors/{id}:
 *   delete:
 *     summary: Eliminar asesor (soft delete)
 *     description: Desactiva un asesor existente por su ID (soft delete)
 *     tags: [Asesores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del asesor
 *     responses:
 *       200:
 *         description: Asesor desactivado exitosamente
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
 *                   example: Asesor desactivado exitosamente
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
 *         description: Asesor no encontrado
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
    action: "eliminar_asesor",
    auth: {
      required: true,
      roles: ROLE_GROUPS.SENIOR_MANAGEMENT,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.CRITICAL,
    paramsSchema: advisorIdParamsSchema,
  },
  async ({ params, authContext, request, logger }) => {
    const { id } = params;
    logger.info({ advisorId: id }, "Deleting advisor (soft delete)");

    // Obtener asesor actual para auditoría
    const currentAdvisor = await advisorService.getAdvisorById(id);
    if (!currentAdvisor) {
      throw createError.notFound("Asesor no encontrado", ErrorCode.NOT_FOUND);
    }

    // Eliminar asesor (soft delete)
    await advisorService.deleteAdvisor(id);

    // Log de auditoría
    if (authContext) {
      await logDataChange(request, authContext, "Advisor", id, "DELETE", currentAdvisor, {
        isActive: false,
        deletedAt: new Date().toISOString(),
      });
    }

    return {
      _meta: { message: "Asesor desactivado exitosamente" },
    };
  }
);
