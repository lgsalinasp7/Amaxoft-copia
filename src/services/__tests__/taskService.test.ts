/**
 * Tests unitarios para taskService.ts
 * Valida lógica de tareas de cotizaciones
 */

import { TaskService } from "../taskService";
import { prisma } from "@/lib/prisma";
import { TaskPriority, TaskStatus } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotationTask: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

describe("TaskService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createTask", () => {
    it("debe crear tarea exitosamente", async () => {
      const mockTask = {
        id: "task-1",
        quotationId: "quot-1",
        advisorId: "advisor-1",
        title: "Tarea de prueba",
        description: "Descripción",
        dueDate: new Date(),
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.PENDING,
        advisor: {
          user: {
            id: "user-1",
            name: "Asesor",
            customId: "ASR001",
          },
        },
        quotation: {
          id: "quot-1",
          consecutiveNumber: "COT-001",
          clientName: "Cliente",
        },
      };

      (prisma.quotationTask.create as jest.Mock).mockResolvedValue(mockTask);

      const result = await TaskService.createTask({
        quotationId: "quot-1",
        advisorId: "advisor-1",
        title: "Tarea de prueba",
        description: "Descripción",
        dueDate: new Date(),
        priority: TaskPriority.MEDIUM,
      });

      expect(result).toEqual(mockTask);
      expect(prisma.quotationTask.create).toHaveBeenCalledWith({
        data: {
          quotationId: "quot-1",
          advisorId: "advisor-1",
          title: "Tarea de prueba",
          description: "Descripción",
          dueDate: expect.any(Date),
          priority: TaskPriority.MEDIUM,
          status: TaskStatus.PENDING,
        },
        include: expect.any(Object),
      });
    });

    it("debe usar valores por defecto", async () => {
      const mockTask = {
        id: "task-1",
        quotationId: "quot-1",
        advisorId: "advisor-1",
        title: "Tarea",
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.PENDING,
      };

      (prisma.quotationTask.create as jest.Mock).mockResolvedValue(mockTask);

      await TaskService.createTask({
        quotationId: "quot-1",
        advisorId: "advisor-1",
        title: "Tarea",
      });

      expect(prisma.quotationTask.create).toHaveBeenCalledWith({
        data: {
          quotationId: "quot-1",
          advisorId: "advisor-1",
          title: "Tarea",
          description: undefined,
          dueDate: undefined,
          priority: TaskPriority.MEDIUM,
          status: TaskStatus.PENDING,
        },
        include: expect.any(Object),
      });
    });

    it("debe manejar errores correctamente", async () => {
      (prisma.quotationTask.create as jest.Mock).mockRejectedValue(new Error("Database error"));

      await expect(
        TaskService.createTask({
          quotationId: "quot-1",
          advisorId: "advisor-1",
          title: "Tarea",
        })
      ).rejects.toThrow("Database error");
    });
  });

  describe("getTasks", () => {
    it("debe obtener tareas con filtros", async () => {
      const mockTasks = [
        {
          id: "task-1",
          quotationId: "quot-1",
          advisorId: "advisor-1",
          title: "Tarea",
          status: TaskStatus.PENDING,
        },
      ];

      (prisma.quotationTask.findMany as jest.Mock).mockResolvedValue(mockTasks);

      const result = await TaskService.getTasks({
        quotationId: "quot-1",
        status: TaskStatus.PENDING,
      });

      expect(result).toEqual(mockTasks);
      expect(prisma.quotationTask.findMany).toHaveBeenCalled();
    });

    it("debe obtener todas las tareas sin filtros", async () => {
      const mockTasks = [
        {
          id: "task-1",
          title: "Tarea",
        },
      ];

      (prisma.quotationTask.findMany as jest.Mock).mockResolvedValue(mockTasks);

      const result = await TaskService.getTasks();

      expect(result).toEqual(mockTasks);
    });
  });

  describe("getTaskById", () => {
    it("debe obtener tarea por ID", async () => {
      const mockTask = {
        id: "task-1",
        title: "Tarea",
      };

      (prisma.quotationTask.findUnique as jest.Mock).mockResolvedValue(mockTask);

      const result = await TaskService.getTaskById("task-1");

      expect(result).toEqual(mockTask);
      expect(prisma.quotationTask.findUnique).toHaveBeenCalledWith({
        where: { id: "task-1" },
        include: expect.any(Object),
      });
    });

    it("debe retornar null si no existe", async () => {
      (prisma.quotationTask.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await TaskService.getTaskById("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("updateTask", () => {
    it("debe actualizar tarea exitosamente", async () => {
      const mockTask = {
        id: "task-1",
        title: "Tarea actualizada",
        status: TaskStatus.COMPLETED,
      };

      (prisma.quotationTask.update as jest.Mock).mockResolvedValue(mockTask);

      const result = await TaskService.updateTask("task-1", {
        title: "Tarea actualizada",
        status: TaskStatus.COMPLETED,
      });

      expect(result).toEqual(mockTask);
      expect(prisma.quotationTask.update).toHaveBeenCalledWith({
        where: { id: "task-1" },
        data: {
          title: "Tarea actualizada",
          status: TaskStatus.COMPLETED,
        },
        include: expect.any(Object),
      });
    });
  });

  describe("deleteTask", () => {
    it("debe eliminar tarea exitosamente", async () => {
      (prisma.quotationTask.delete as jest.Mock).mockResolvedValue({});

      const result = await TaskService.deleteTask("task-1");

      expect(result).toEqual({ success: true });
      expect(prisma.quotationTask.delete).toHaveBeenCalledWith({
        where: { id: "task-1" },
      });
    });
  });

  describe("getQuotationTasks", () => {
    it("debe obtener tareas de una cotización", async () => {
      const mockTasks = [
        {
          id: "task-1",
          quotationId: "quot-1",
          title: "Tarea",
        },
      ];

      (prisma.quotationTask.findMany as jest.Mock).mockResolvedValue(mockTasks);

      const result = await TaskService.getQuotationTasks("quot-1");

      expect(result).toEqual(mockTasks);
    });
  });

  describe("completeTask", () => {
    it("debe marcar tarea como completada", async () => {
      const mockTask = {
        id: "task-1",
        status: TaskStatus.COMPLETED,
      };

      (prisma.quotationTask.findUnique as jest.Mock).mockResolvedValue({
        id: "task-1",
        completedAt: null,
      });
      (prisma.quotationTask.update as jest.Mock).mockResolvedValue(mockTask);

      const result = await TaskService.completeTask("task-1");

      expect(result).toEqual(mockTask);
    });
  });

  describe("getUpcomingTasks", () => {
    it("debe obtener tareas próximas a vencer", async () => {
      const mockTasks = [
        {
          id: "task-1",
          dueDate: new Date(),
        },
      ];

      (prisma.quotationTask.findMany as jest.Mock).mockResolvedValue(mockTasks);

      const result = await TaskService.getUpcomingTasks("advisor-1", 7);

      expect(result).toEqual(mockTasks);
      expect(prisma.quotationTask.findMany).toHaveBeenCalled();
    });
  });
});
