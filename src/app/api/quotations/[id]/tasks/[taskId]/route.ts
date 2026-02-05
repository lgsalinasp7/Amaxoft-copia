import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { TaskPriority, TaskStatus } from "@prisma/client";

const paramsSchema = z.object({
  id: z.string().min(1),
  taskId: z.string().min(1),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  status: z.nativeEnum(TaskStatus).optional(),
});

/**
 * @swagger
 * /api/quotations/{id}/tasks/{taskId}:
 *   patch:
 *     summary: Actualizar tarea
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *   delete:
 *     summary: Eliminar tarea
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; taskId: string }> }
) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const resolvedParams = await params;
    const validation = paramsSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { id: quotationId, taskId } = validation.data;
    const body = await request.json();
    const bodyValidation = updateTaskSchema.safeParse(body);

    if (!bodyValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: bodyValidation.error.issues,
        },
        { status: 400 }
      );
    }

    // Verificar que la tarea existe y pertenece a la cotización
    const task = await prisma.quotationTask.findUnique({
      where: { id: taskId },
    });

    if (!task || task.quotationId !== quotationId) {
      return NextResponse.json({ success: false, error: "Tarea no encontrada" }, { status: 404 });
    }

    // Verificar permisos: asesores solo pueden actualizar sus propias tareas
    const isAdmin = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role);
    const isAdvisor = ["ASIN", "ASEX"].includes(user.role);

    if (isAdvisor) {
      const advisor = await prisma.advisor.findUnique({
        where: { userId: user.id },
      });

      if (!advisor || task.advisorId !== advisor.id) {
        return NextResponse.json(
          { success: false, error: "No tienes permisos para modificar esta tarea" },
          { status: 403 }
        );
      }
    }

    // Preparar datos de actualización
    const updateData: Record<string, unknown> = {};
    if (bodyValidation.data.title !== undefined) updateData.title = bodyValidation.data.title;
    if (bodyValidation.data.description !== undefined)
      updateData.description = bodyValidation.data.description;
    if (bodyValidation.data.dueDate !== undefined) {
      updateData.dueDate = bodyValidation.data.dueDate
        ? new Date(bodyValidation.data.dueDate)
        : null;
    }
    if (bodyValidation.data.priority !== undefined)
      updateData.priority = bodyValidation.data.priority;
    if (bodyValidation.data.status !== undefined) {
      updateData.status = bodyValidation.data.status;
      // Si se marca como completada, establecer completedAt
      if (bodyValidation.data.status === TaskStatus.COMPLETED && !task.completedAt) {
        updateData.completedAt = new Date();
      }
      // Si se cambia de completada a otro estado, limpiar completedAt
      if (bodyValidation.data.status !== TaskStatus.COMPLETED && task.completedAt) {
        updateData.completedAt = null;
      }
    }

    // Actualizar tarea
    const updatedTask = await prisma.quotationTask.update({
      where: { id: taskId },
      data: updateData,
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
        taskId,
        quotationId,
        updatedBy: user.customId,
        newStatus: bodyValidation.data.status,
      },
      "Quotation task updated"
    );

    return NextResponse.json({
      success: true,
      data: {
        task: updatedTask,
      },
      message: "Tarea actualizada exitosamente",
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; taskId: string }> }
) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const resolvedParams = await params;
    const validation = paramsSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { id: quotationId, taskId } = validation.data;

    // Verificar que la tarea existe y pertenece a la cotización
    const task = await prisma.quotationTask.findUnique({
      where: { id: taskId },
    });

    if (!task || task.quotationId !== quotationId) {
      return NextResponse.json({ success: false, error: "Tarea no encontrada" }, { status: 404 });
    }

    // Verificar permisos: asesores solo pueden eliminar sus propias tareas
    const isAdmin = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role);
    const isAdvisor = ["ASIN", "ASEX"].includes(user.role);

    if (isAdvisor) {
      const advisor = await prisma.advisor.findUnique({
        where: { userId: user.id },
      });

      if (!advisor || task.advisorId !== advisor.id) {
        return NextResponse.json(
          { success: false, error: "No tienes permisos para eliminar esta tarea" },
          { status: 403 }
        );
      }
    }

    // Eliminar tarea
    await prisma.quotationTask.delete({
      where: { id: taskId },
    });

    logger.info(
      {
        taskId,
        quotationId,
        deletedBy: user.customId,
      },
      "Quotation task deleted"
    );

    return NextResponse.json({
      success: true,
      message: "Tarea eliminada exitosamente",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
