import { z } from "zod";
import { createApiHandlerWithParams } from "@/lib/api-handler";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { prisma } from "@/lib/prisma";
import { ContactType } from "@prisma/client";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { createError, ErrorCode } from "@/lib/errors";

const quotationIdParamsSchema = z.object({
  id: z.string().min(1),
});

const createInteractionSchema = z.object({
  contactType: z.nativeEnum(ContactType),
  type: z.string().min(1),
  subject: z.string().optional(),
  notes: z.string().min(1),
  duration: z.number().int().positive().optional(),
  scheduledAt: z.string().optional(),
  completedAt: z.string().optional(),
  outcome: z.string().optional(),
});

/**
 * @swagger
 * /api/quotations/{id}/interactions:
 *   get:
 *     summary: Listar interacciones de una cotización
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 */
export const GET = createApiHandlerWithParams(
  {
    action: "listar_interacciones_cotizacion",
    auth: {
      required: true,
      roles: ROLE_GROUPS.STAFF,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    paramsSchema: quotationIdParamsSchema,
  },
  async ({ params, user, logger }) => {
    const { id: quotationId } = params;
    logger.info({ quotationId }, "Fetching quotation interactions");

    // Verificar que la cotización existe
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        advisorQuotations: {
          include: {
            advisor: {
              include: {
                user: {
                  select: { id: true },
                },
              },
            },
          },
        },
      },
    });

    if (!quotation) {
      throw createError.notFound("Cotización no encontrada", ErrorCode.NOT_FOUND);
    }

    // Verificar permisos para asesores
    const isAdvisor = ROLE_GROUPS.ALL_ADVISORS.includes(user!.role);

    if (isAdvisor) {
      const advisor = await prisma.advisor.findUnique({
        where: { userId: user!.id },
      });

      if (!advisor) {
        throw createError.notFound("No se encontró el asesor asociado", ErrorCode.NOT_FOUND);
      }

      const hasAssignment = quotation.advisorQuotations.some((aq) => aq.advisorId === advisor.id);

      if (!hasAssignment) {
        throw createError.forbidden(
          "No tienes permisos para ver esta cotización",
          ErrorCode.FORBIDDEN
        );
      }
    }

    // Obtener interacciones
    const interactions = await prisma.quotationInteraction.findMany({
      where: { quotationId },
      include: {
        advisor: {
          include: {
            user: {
              select: { id: true, name: true, customId: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return { interactions };
  }
);

/**
 * @swagger
 * /api/quotations/{id}/interactions:
 *   post:
 *     summary: Crear nueva interacción
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 */
export const POST = createApiHandlerWithParams(
  {
    action: "crear_interaccion_cotizacion",
    auth: {
      required: true,
      roles: ROLE_GROUPS.STAFF,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.CREATE,
    paramsSchema: quotationIdParamsSchema,
    bodySchema: createInteractionSchema,
  },
  async ({ params, body, user, logger }) => {
    const { id: quotationId } = params;
    logger.info({ quotationId }, "Creating quotation interaction");

    // Verificar que la cotización existe
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        advisorQuotations: {
          include: {
            advisor: {
              include: {
                user: {
                  select: { id: true },
                },
              },
            },
          },
        },
      },
    });

    if (!quotation) {
      throw createError.notFound("Cotización no encontrada", ErrorCode.NOT_FOUND);
    }

    // Verificar permisos
    const isAdvisor = ROLE_GROUPS.ALL_ADVISORS.includes(user!.role);
    let advisorId: string;

    if (isAdvisor) {
      const advisor = await prisma.advisor.findUnique({
        where: { userId: user!.id },
      });

      if (!advisor) {
        throw createError.notFound("No se encontró el asesor asociado", ErrorCode.NOT_FOUND);
      }

      const hasAssignment = quotation.advisorQuotations.some((aq) => aq.advisorId === advisor.id);

      if (!hasAssignment) {
        throw createError.forbidden(
          "No tienes permisos para crear interacciones en esta cotización",
          ErrorCode.FORBIDDEN
        );
      }

      advisorId = advisor.id;
    } else {
      // Para admins, usar el primer asesor asignado
      const firstAssignment = quotation.advisorQuotations[0];
      if (!firstAssignment) {
        throw createError.validation("La cotización no tiene asesor asignado");
      }
      advisorId = firstAssignment.advisorId;
    }

    // Crear interacción
    const interaction = await prisma.quotationInteraction.create({
      data: {
        quotationId,
        advisorId,
        contactType: body.contactType,
        type: body.type,
        subject: body.subject,
        notes: body.notes,
        duration: body.duration,
        scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
        completedAt: body.completedAt ? new Date(body.completedAt) : null,
        outcome: body.outcome,
      },
      include: {
        advisor: {
          include: {
            user: {
              select: { id: true, name: true, customId: true },
            },
          },
        },
      },
    });

    logger.info(
      {
        interactionId: interaction.id,
        quotationId,
        advisorId,
        contactType: body.contactType,
        createdBy: user!.customId,
      },
      "Quotation interaction created"
    );

    return {
      interaction,
      _meta: { message: "Interacción creada exitosamente", status: 201 },
    };
  }
);
