import { prisma } from "@/lib/prisma";
import { TaskPriority, TaskStatus, Prisma } from "@prisma/client";
import { logger } from "@/lib/logger";

export interface CreateTaskData {
  quotationId: string;
  advisorId: string;
  title: string;
  description?: string;
  dueDate?: Date;
  priority?: TaskPriority;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  dueDate?: Date | null;
  priority?: TaskPriority;
  status?: TaskStatus;
}

export interface TaskFilters {
  quotationId?: string;
  advisorId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  overdue?: boolean;
}

export class TaskService {
  /**
   * Crear una nueva tarea
   */
  static async createTask(data: CreateTaskData) {
    try {
      const task = await prisma.quotationTask.create({
        data: {
          quotationId: data.quotationId,
          advisorId: data.advisorId,
          title: data.title,
          description: data.description,
          dueDate: data.dueDate,
          priority: data.priority || TaskPriority.MEDIUM,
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
          quotation: {
            select: {
              id: true,
              consecutiveNumber: true,
              clientName: true,
            },
          },
        },
      });

      logger.info(
        {
          taskId: task.id,
          quotationId: data.quotationId,
          advisorId: data.advisorId,
        },
        "Task created"
      );

      return task;
    } catch (error) {
      logger.error({ error, data }, "Error creating task");
      throw error;
    }
  }

  /**
   * Obtener tareas con filtros
   */
  static async getTasks(filters: TaskFilters = {}) {
    try {
      const where: Prisma.QuotationTaskWhereInput = {};

      if (filters.quotationId) {
        where.quotationId = filters.quotationId;
      }

      if (filters.advisorId) {
        where.advisorId = filters.advisorId;
      }

      if (filters.status) {
        where.status = filters.status;
      }

      if (filters.priority) {
        where.priority = filters.priority;
      }

      if (filters.overdue) {
        where.dueDate = {
          lt: new Date(),
        };
        where.status = {
          not: TaskStatus.COMPLETED,
        };
      }

      const tasks = await prisma.quotationTask.findMany({
        where,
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
          quotation: {
            select: {
              id: true,
              consecutiveNumber: true,
              clientName: true,
            },
          },
        },
        orderBy: [{ status: "asc" }, { dueDate: "asc" }, { priority: "desc" }],
      });

      return tasks;
    } catch (error) {
      logger.error({ error, filters }, "Error getting tasks");
      throw error;
    }
  }

  /**
   * Obtener tareas de una cotización específica
   */
  static async getQuotationTasks(quotationId: string) {
    return this.getTasks({ quotationId });
  }

  /**
   * Obtener tareas próximas a vencer
   */
  static async getUpcomingTasks(advisorId: string, days: number = 7) {
    try {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + days);

      const tasks = await prisma.quotationTask.findMany({
        where: {
          advisorId,
          status: {
            not: TaskStatus.COMPLETED,
          },
          dueDate: {
            lte: futureDate,
            gte: new Date(),
          },
        },
        include: {
          quotation: {
            select: {
              id: true,
              consecutiveNumber: true,
              clientName: true,
            },
          },
        },
        orderBy: {
          dueDate: "asc",
        },
      });

      return tasks;
    } catch (error) {
      logger.error({ error, advisorId, days }, "Error getting upcoming tasks");
      throw error;
    }
  }

  /**
   * Obtener tarea por ID
   */
  static async getTaskById(taskId: string) {
    try {
      const task = await prisma.quotationTask.findUnique({
        where: { id: taskId },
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
          quotation: {
            select: {
              id: true,
              consecutiveNumber: true,
              clientName: true,
            },
          },
        },
      });

      return task;
    } catch (error) {
      logger.error({ error, taskId }, "Error getting task by ID");
      throw error;
    }
  }

  /**
   * Actualizar tarea
   */
  static async updateTask(taskId: string, data: UpdateTaskData) {
    try {
      const updateData: Prisma.QuotationTaskUpdateInput = {};

      if (data.title !== undefined) updateData.title = data.title;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.dueDate !== undefined) updateData.dueDate = data.dueDate;
      if (data.priority !== undefined) updateData.priority = data.priority;
      if (data.status !== undefined) {
        updateData.status = data.status;
        // Si se marca como completada, establecer completedAt
        if (data.status === TaskStatus.COMPLETED) {
          const task = await this.getTaskById(taskId);
          if (task && !task.completedAt) {
            updateData.completedAt = new Date();
          }
        } else if (
          data.status === TaskStatus.PENDING ||
          data.status === TaskStatus.IN_PROGRESS ||
          data.status === TaskStatus.CANCELLED
        ) {
          // Si se cambia de completada a otro estado, limpiar completedAt
          updateData.completedAt = null;
        }
      }

      const task = await prisma.quotationTask.update({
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
          quotation: {
            select: {
              id: true,
              consecutiveNumber: true,
              clientName: true,
            },
          },
        },
      });

      logger.info({ taskId, newStatus: data.status }, "Task updated");

      return task;
    } catch (error) {
      logger.error({ error, taskId, data }, "Error updating task");
      throw error;
    }
  }

  /**
   * Marcar tarea como completada
   */
  static async completeTask(taskId: string) {
    return this.updateTask(taskId, {
      status: TaskStatus.COMPLETED,
    });
  }

  /**
   * Eliminar tarea
   */
  static async deleteTask(taskId: string) {
    try {
      await prisma.quotationTask.delete({
        where: { id: taskId },
      });

      logger.info({ taskId }, "Task deleted");

      return { success: true };
    } catch (error) {
      logger.error({ error, taskId }, "Error deleting task");
      throw error;
    }
  }
}
