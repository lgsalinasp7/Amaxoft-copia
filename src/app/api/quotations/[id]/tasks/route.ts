import { NextResponse } from "next/server";
import { z } from "zod";
import { createApiHandlerWithParams } from "@/lib/api-handler";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { prisma } from "@/lib/prisma";
import { TaskPriority, TaskStatus } from "@prisma/client";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { createError, ErrorCode } from "@/lib/errors";

const quotationIdParamsSchema = z.object({
  id: z.string().min(1),
});

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
});

/**
 * @swagger
 * /api/quotations/{id}/tasks:
 *   get:
 *     summary: Listar tareas de una cotización
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *   post:
 *     summary: Crear nueva tarea
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 */
export const GET = createApiHandlerWithParams(
  {
    action: "listar_tareas_cotizacion",
    auth: {
      required: true,
      roles: ROLE_GROUPS.STAFF,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    paramsSchema: quotationIdParamsSchema,
  },
  async ({ params, user, logger }) => {
    const { id: quotationId } = params;
    logger.info({ quotationId }, "Fetching quotation tasks");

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

    // Obtener tareas
    const tasks = await prisma.quotationTask.findMany({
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
      orderBy: [{ status: "asc" }, { dueDate: "asc" }, { priority: "desc" }],
    });

    return { tasks };
  }
);

export const POST = createApiHandlerWithParams(
  {
    action: "crear_tarea_cotizacion",
    auth: {
      required: true,
      roles: ROLE_GROUPS.STAFF,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.CREATE,
    paramsSchema: quotationIdParamsSchema,
    bodySchema: createTaskSchema,
  },
  async ({ params, body, user, logger }) => {
    const { id: quotationId } = params;
    logger.info({ quotationId }, "Creating quotation task");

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
          "No tienes permisos para crear tareas en esta cotización",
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

    // Crear tarea
    const task = await prisma.quotationTask.create({
      data: {
        quotationId,
        advisorId,
        title: body.title,
        description: body.description,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        priority: body.priority || TaskPriority.MEDIUM,
        status: TaskStatus.PENDING,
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
      { taskId: task.id, quotationId, advisorId, createdBy: user!.customId },
      "Quotation task created"
    );

    return {
      task,
      _meta: { message: "Tarea creada exitosamente", status: 201 },
    };
  }
);
