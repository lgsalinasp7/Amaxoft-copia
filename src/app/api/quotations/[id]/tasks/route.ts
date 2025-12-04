import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { TaskPriority, TaskStatus } from "@prisma/client";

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
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const { id: quotationId } = await params;

    // Validar parámetros
    const paramsValidation = quotationIdParamsSchema.safeParse({ id: quotationId });
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: paramsValidation.error.issues,
        },
        { status: 400 }
      );
    }

    // Verificar que la cotización existe y el usuario tiene acceso
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        advisorQuotations: {
          include: {
            advisor: {
              include: {
                user: {
                  select: {
                    id: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    // Verificar permisos: asesores solo pueden ver tareas de sus cotizaciones
    const isAdmin = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role);
    const isAdvisor = ["ASIN", "ASEX"].includes(user.role);

    if (isAdvisor) {
      const advisor = await prisma.advisor.findUnique({
        where: { userId: user.id },
      });

      if (!advisor) {
        return NextResponse.json(
          { success: false, error: "No se encontró el asesor asociado" },
          { status: 404 }
        );
      }

      const hasAssignment = quotation.advisorQuotations.some(
        (aq) => aq.advisorId === advisor.id
      );

      if (!hasAssignment) {
        return NextResponse.json(
          { success: false, error: "No tienes permisos para ver esta cotización" },
          { status: 403 }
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
              select: {
                id: true,
                name: true,
                customId: true,
              },
            },
          },
        },
      },
      orderBy: [
        { status: "asc" },
        { dueDate: "asc" },
        { priority: "desc" },
      ],
    });

    return NextResponse.json({
      success: true,
      data: {
        tasks,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const { id: quotationId } = await params;
    const body = await request.json();
    const validation = createTaskSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    // Verificar que la cotización existe
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        advisorQuotations: {
          include: {
            advisor: {
              include: {
                user: {
                  select: {
                    id: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    // Verificar permisos: asesores solo pueden crear tareas en sus cotizaciones
    const isAdmin = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role);
    const isAdvisor = ["ASIN", "ASEX"].includes(user.role);

    let advisorId: string;

    if (isAdvisor) {
      const advisor = await prisma.advisor.findUnique({
        where: { userId: user.id },
      });

      if (!advisor) {
        return NextResponse.json(
          { success: false, error: "No se encontró el asesor asociado" },
          { status: 404 }
        );
      }

      const hasAssignment = quotation.advisorQuotations.some(
        (aq) => aq.advisorId === advisor.id
      );

      if (!hasAssignment) {
        return NextResponse.json(
          { success: false, error: "No tienes permisos para crear tareas en esta cotización" },
          { status: 403 }
        );
      }

      advisorId = advisor.id;
    } else {
      // Para admins, usar el primer asesor asignado o crear una asignación temporal
      const firstAssignment = quotation.advisorQuotations[0];
      if (!firstAssignment) {
        return NextResponse.json(
          { success: false, error: "La cotización no tiene asesor asignado" },
          { status: 400 }
        );
      }
      advisorId = firstAssignment.advisorId;
    }

    // Crear tarea
    const task = await prisma.quotationTask.create({
      data: {
        quotationId,
        advisorId,
        title: validation.data.title,
        description: validation.data.description,
        dueDate: validation.data.dueDate ? new Date(validation.data.dueDate) : null,
        priority: validation.data.priority || TaskPriority.MEDIUM,
        status: TaskStatus.PENDING,
      },
      include: {
        advisor: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                customId: true,
              },
            },
          },
        },
      },
    });

    logger.info(
      {
        taskId: task.id,
        quotationId,
        advisorId,
        createdBy: user.customId,
      },
      "Quotation task created"
    );

    return NextResponse.json({
      success: true,
      data: {
        task,
      },
      message: "Tarea creada exitosamente",
    });
  } catch (error) {
    return handleApiError(error);
  }
}

