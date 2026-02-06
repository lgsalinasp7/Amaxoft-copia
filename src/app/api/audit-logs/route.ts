import { z } from "zod";
import { createApiHandler } from "@/lib/api-handler";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { prisma } from "@/lib/prisma";
import { listQuerySchema } from "@/lib/validations/common-schemas";
import { ROLE_GROUPS } from "@/lib/constants/roles";

// Esquemas de validación
const getAuditLogsQuerySchema = listQuerySchema.extend({
  userId: z.string().optional(),
  entityType: z.string().optional(),
  entityId: z.string().optional(),
  action: z.string().optional(),
  resourceType: z.string().optional(),
});

const createAuditLogSchema = z.object({
  userId: z.string().min(1),
  action: z.string().min(1),
  entityType: z.string().min(1),
  entityId: z.string().min(1),
  oldValues: z.any().optional(),
  newValues: z.any().optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
  notes: z.string().optional(),
});

/**
 * @swagger
 * /api/audit-logs:
 *   get:
 *     summary: Listar logs de auditoría
 *     description: Obtiene una lista paginada de logs de auditoría con filtros opcionales
 *     tags: [Auditoría]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: ID del usuario
 *       - in: query
 *         name: entityType
 *         schema:
 *           type: string
 *         description: Tipo de entidad
 *       - in: query
 *         name: entityId
 *         schema:
 *           type: string
 *         description: ID de la entidad
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *         description: Acción realizada
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de inicio
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de fin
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
 *         description: Logs de auditoría obtenidos exitosamente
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
 *                     logs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           userId:
 *                             type: string
 *                           action:
 *                             type: string
 *                           entityType:
 *                             type: string
 *                           entityId:
 *                             type: string
 *                           timestamp:
 *                             type: string
 *                             format: date-time
 *                           ipAddress:
 *                             type: string
 *                           userAgent:
 *                             type: string
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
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
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const GET = createApiHandler(
  {
    action: "listar_logs_auditoria",
    auth: {
      required: true,
      roles: ROLE_GROUPS.MANAGEMENT,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    querySchema: getAuditLogsQuerySchema,
  },
  async ({ query: filters }) => {
    const {
      userId,
      entityType,
      entityId,
      action,
      dateFrom,
      dateTo,
      page: rawPage = 1,
      limit: rawLimit = 10,
    } = filters;

    // Asegurar que limit y page sean números (pueden venir como string desde query params)
    const page =
      typeof rawPage === "string"
        ? parseInt(rawPage, 10) || 1
        : typeof rawPage === "number"
          ? rawPage
          : 1;
    const limit =
      typeof rawLimit === "string"
        ? parseInt(rawLimit, 10) || 10
        : typeof rawLimit === "number"
          ? rawLimit
          : 10;

    // Validar que limit esté en un rango válido
    const numericLimit = limit > 0 && limit <= 100 ? limit : 10;
    const skip = (page - 1) * numericLimit;

    const where: any = {};

    if (userId) where.userId = userId;
    if (entityType) where.entityType = entityType;
    if (entityId) where.entityId = entityId;
    if (action) where.action = action;
    if (dateFrom || dateTo) {
      where.timestamp = {};
      if (dateFrom) where.timestamp.gte = dateFrom;
      if (dateTo) where.timestamp.lte = dateTo;
    }

    const [auditLogs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              customId: true,
              email: true,
            },
          },
        },
        skip,
        take: numericLimit,
        orderBy: { timestamp: "desc" },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      auditLogs,
      total,
      page,
      limit: numericLimit,
      totalPages: Math.ceil(total / numericLimit),
    };
  }
);

/**
 * @swagger
 * /api/audit-logs:
 *   post:
 *     summary: Crear log de auditoría
 *     description: Crea un nuevo log de auditoría en el sistema
 *     tags: [Auditoría]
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
 *               - action
 *               - entityType
 *               - entityId
 *             properties:
 *               userId:
 *                 type: string
 *                 example: "user123"
 *               action:
 *                 type: string
 *                 example: "CREATE"
 *               entityType:
 *                 type: string
 *                 example: "User"
 *               entityId:
 *                 type: string
 *                 example: "entity456"
 *               oldValues:
 *                 type: object
 *                 description: Valores anteriores
 *               newValues:
 *                 type: object
 *                 description: Valores nuevos
 *               ipAddress:
 *                 type: string
 *                 example: "192.168.1.1"
 *               userAgent:
 *                 type: string
 *                 example: "Mozilla/5.0..."
 *               notes:
 *                 type: string
 *                 example: "Operación realizada manualmente"
 *     responses:
 *       201:
 *         description: Log de auditoría creado exitosamente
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
 *                     userId:
 *                       type: string
 *                     action:
 *                       type: string
 *                     entityType:
 *                       type: string
 *                     entityId:
 *                       type: string
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *                 message:
 *                   type: string
 *                   example: "Log de auditoría creado exitosamente"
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
export const POST = createApiHandler(
  {
    action: "crear_audit_log",
    auth: {
      required: true,
      roles: ROLE_GROUPS.SENIOR_MANAGEMENT,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.CREATE,
    bodySchema: createAuditLogSchema,
  },
  async ({ body, logger }) => {
    logger.info({}, "Creating audit log");

    // Crear log de auditoría
    const auditLog = await prisma.auditLog.create({
      data: {
        ...body,
        timestamp: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true,
          },
        },
      },
    });

    return {
      ...auditLog,
      _meta: { message: "Log de auditoría creado exitosamente", status: 201 },
    };
  }
);
