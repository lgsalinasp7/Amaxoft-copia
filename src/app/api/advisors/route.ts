import { z } from "zod";
import { createApiHandler } from "@/lib/api-handler";
import { logDataChange } from "@/lib/middleware-modules/audit";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { advisorService } from "@/services/advisorService";
import { AdvisorType } from "@prisma/client";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { listQuerySchema, activeFilterSchema } from "@/lib/validations/common-schemas";

// Esquemas de validación
const getAdvisorsQuerySchema = listQuerySchema.merge(activeFilterSchema).extend({
  advisorType: z.nativeEnum(AdvisorType).optional(),
  region: z.string().optional(),
  specialization: z.string().optional(),
  city: z.string().optional(),
  department: z.string().optional(),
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
export const GET = createApiHandler(
  {
    action: "listar_asesores",
    auth: {
      required: true,
      roles: ROLE_GROUPS.STAFF,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    querySchema: getAdvisorsQuerySchema,
  },
  async ({ query: filters }) => {
    const advisors = await advisorService.getAdvisors(filters);
    return advisors;
  }
);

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
export const POST = createApiHandler(
  {
    action: "crear_asesor",
    auth: {
      required: true,
      roles: ROLE_GROUPS.MANAGEMENT,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.CREATE,
    bodySchema: createAdvisorSchema,
  },
  async ({ body, authContext, request, logger }) => {
    logger.info({}, "Creating new advisor");

    // Crear asesor
    const advisor = await advisorService.createAdvisor(body);

    // Log de auditoría
    if (authContext) {
      await logDataChange(request, authContext, "Advisor", advisor.id, "CREATE", null, {
        customId: advisor.customId,
        advisorType: advisor.advisorType,
        specialization: advisor.specialization,
      });
    }

    return {
      ...advisor,
      _meta: { message: "Asesor creado exitosamente", status: 201 },
    };
  }
);
