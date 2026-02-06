import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { QuotationStatus, Prisma } from "@prisma/client";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { listQuerySchema } from "@/lib/validations/common-schemas";
import { createApiHandler } from "@/lib/api-handler";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";

const getAvailableQuotationsSchema = listQuerySchema.extend({
  status: z.nativeEnum(QuotationStatus).optional(),
  advisorId: z.string().optional(),
});

/**
 * @swagger
 * /api/quotations/available:
 *   get:
 *     summary: Obtener cotizaciones disponibles para asignación
 *     description: Lista las cotizaciones que están disponibles para que los asesores las tomen o para asignación manual
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *         description: Límite de resultados por página
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [OPEN, ASSIGNED, PENDING_APPROVAL]
 *         description: Filtrar por estado
 *     responses:
 *       200:
 *         description: Lista de cotizaciones disponibles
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
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "quot_123"
 *                           consecutiveNumber:
 *                             type: string
 *                             example: "COT-000001"
 *                           clientName:
 *                             type: string
 *                             example: "Empresa ABC SAS"
 *                           clientEmail:
 *                             type: string
 *                             example: "contacto@empresaabc.com"
 *                           clientPhone:
 *                             type: string
 *                             example: "+57 300 123 4567"
 *                           finalTotal:
 *                             type: number
 *                             example: 3421250
 *                           status:
 *                             type: string
 *                             example: "OPEN"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           membership:
 *                             type: object
 *                             properties:
 *                               name:
 *                                 type: string
 *                                 example: "Premium"
 *                               level:
 *                                 type: string
 *                                 example: "PRO"
 *                           contractPlan:
 *                             type: object
 *                             properties:
 *                               name:
 *                                 type: string
 *                                 example: "Plan Premium"
 *                           timeWithoutAssignment:
 *                             type: string
 *                             example: "4 horas 23 minutos"
 *                           alertLevel:
 *                             type: string
 *                             enum: [GREEN, YELLOW, RED]
 *                             example: "GREEN"
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 10
 *                         total:
 *                           type: integer
 *                           example: 25
 *                         totalPages:
 *                           type: integer
 *                           example: 3
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export const GET = createApiHandler(
  {
    action: "listar_cotizaciones_disponibles",
    auth: {
      required: true,
      roles: ROLE_GROUPS.STAFF,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    querySchema: getAvailableQuotationsSchema,
  },
  async ({ query: filters, user }) => {
    if (!user) {
      throw new Error("Usuario no autenticado");
    }

    // Verificar que el usuario tenga permisos para ver cotizaciones disponibles
    if (!ROLE_GROUPS.STAFF.includes(user.role)) {
      throw new Error("No tienes permisos para ver cotizaciones disponibles");
    }

    const { page = 1, limit = 10, status } = filters;
    const pageNum = typeof page === "string" ? parseInt(page) : page;
    const limitNum = typeof limit === "string" ? parseInt(limit) : limit;
    const skip = (pageNum - 1) * limitNum;

    // Construir filtros
    const whereClause: Prisma.QuotationWhereInput = {
      // Solo cotizaciones que no están asignadas o están en estado específico
      OR: [{ status: QuotationStatus.OPEN }, { status: QuotationStatus.ASSIGNED }],
    };

    if (status) {
      whereClause.OR = [{ status }];
    }

    // Obtener cotizaciones disponibles
    const quotations = await prisma.quotation.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            name: true,
            email: true,
            customId: true,
          },
        },
        membership: {
          select: {
            name: true,
          },
        },
        contractPlan: {
          select: {
            name: true,
            description: true,
          },
        },
        advisorQuotations: {
          include: {
            advisor: {
              include: {
                user: {
                  select: {
                    name: true,
                    customId: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limitNum,
    });

    // Calcular tiempo sin asignación y nivel de alerta
    const quotationsWithTime = quotations.map((quotation) => {
      const now = new Date();
      const createdAt = new Date(quotation.createdAt);
      const timeDiff = now.getTime() - createdAt.getTime();
      const hours = Math.floor(timeDiff / (1000 * 60 * 60));
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));

      let alertLevel = "GREEN";
      if (hours >= 18) {
        alertLevel = "RED";
      } else if (hours >= 6) {
        alertLevel = "YELLOW";
      }

      return {
        ...quotation,
        timeWithoutAssignment: `${hours} horas ${minutes} minutos`,
        alertLevel,
        isAssigned: quotation.advisorQuotations.length > 0,
        assignedAdvisor: quotation.advisorQuotations[0]?.advisor?.user || null,
      };
    });

    // Contar total de cotizaciones
    const total = await prisma.quotation.count({ where: whereClause });

    return {
      quotations: quotationsWithTime,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    };
  }
);
