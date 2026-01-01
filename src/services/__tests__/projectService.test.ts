/**
 * Tests unitarios para projectService.ts
 * Valida lógica de proyectos
 */

import { ProjectService } from "../projectService";
import { prisma } from "@/lib/prisma";
import { ProjectStatus, MilestoneStatus, MeetingStatus } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
    project: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
    },
    projectMilestone: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    meeting: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    document: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe("ProjectService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createProject", () => {
    it("debe crear proyecto exitosamente con permisos de administrador", async () => {
      const mockAdminUser = {
        id: "admin-1",
        role: "ADM1",
      };

      const mockProject = {
        id: "project-1",
        userId: "user-1",
        name: "Proyecto de prueba",
        status: ProjectStatus.PLANNING,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockAdminUser);
      (prisma.project.create as jest.Mock).mockResolvedValue(mockProject);

      const service = new ProjectService();
      const result = await service.createProject(
        {
          userId: "user-1",
          name: "Proyecto de prueba",
        },
        "admin-1"
      );

      expect(result).toEqual(mockProject);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: "admin-1" },
      });
      expect(prisma.project.create).toHaveBeenCalled();
    });

    it("debe rechazar creación sin permisos de administrador", async () => {
      const mockUser = {
        id: "user-1",
        role: "CLI1",
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const service = new ProjectService();

      await expect(
        service.createProject(
          {
            userId: "user-1",
            name: "Proyecto de prueba",
          },
          "user-1"
        )
      ).rejects.toThrow("Solo administradores pueden crear proyectos");
    });
  });

  describe("getProjectById", () => {
    it("debe obtener proyecto por ID", async () => {
      const mockProject = {
        id: "project-1",
        name: "Proyecto de prueba",
      };

      (prisma.project.findUnique as jest.Mock).mockResolvedValue(mockProject);

      const service = new ProjectService();
      const result = await service.getProjectById("project-1");

      expect(result).toEqual(mockProject);
      expect(prisma.project.findUnique).toHaveBeenCalledWith({
        where: { id: "project-1" },
        include: expect.any(Object),
      });
    });

    it("debe retornar null si proyecto no existe", async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValue(null);

      const service = new ProjectService();
      const result = await service.getProjectById("project-1");

      expect(result).toBeNull();
    });
  });

  describe("getProjects", () => {
    it("debe listar proyectos con filtros", async () => {
      const mockProjects = [
        {
          id: "project-1",
          name: "Proyecto 1",
          status: ProjectStatus.PLANNING,
        },
      ];

      (prisma.project.findMany as jest.Mock).mockResolvedValue(mockProjects);
      (prisma.project.count as jest.Mock).mockResolvedValue(1);

      const service = new ProjectService();
      const result = await service.getProjects({
        page: 1,
        limit: 10,
      });

      expect(result.projects).toEqual(mockProjects);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it("debe filtrar proyectos por usuario", async () => {
      const mockProjects = [
        {
          id: "project-1",
          userId: "user-1",
          name: "Proyecto 1",
        },
      ];

      (prisma.project.findMany as jest.Mock).mockResolvedValue(mockProjects);
      (prisma.project.count as jest.Mock).mockResolvedValue(1);

      const service = new ProjectService();
      await service.getProjects({
        userId: "user-1",
      });

      expect(prisma.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: "user-1",
          }),
        })
      );
    });
  });

  describe("updateProject", () => {
    it("debe actualizar proyecto exitosamente", async () => {
      const mockProject = {
        id: "project-1",
        name: "Proyecto original",
      };

      const mockUpdatedProject = {
        id: "project-1",
        name: "Proyecto actualizado",
      };

      (prisma.project.findUnique as jest.Mock).mockResolvedValue(mockProject);
      (prisma.project.update as jest.Mock).mockResolvedValue(mockUpdatedProject);

      const service = new ProjectService();
      const result = await service.updateProject(
        "project-1",
        {
          name: "Proyecto actualizado",
        },
        "user-1"
      );

      expect(result).toEqual(mockUpdatedProject);
      expect(prisma.project.update).toHaveBeenCalled();
    });

    it("debe rechazar actualización si proyecto no existe", async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValue(null);

      const service = new ProjectService();

      await expect(
        service.updateProject("project-1", { name: "Nuevo nombre" }, "user-1")
      ).rejects.toThrow("Proyecto no encontrado");
    });
  });

  describe("deleteProject", () => {
    it("debe eliminar proyecto exitosamente con permisos", async () => {
      const mockProject = {
        id: "project-1",
      };

      const mockAdminUser = {
        id: "admin-1",
        role: "ADM1",
      };

      (prisma.project.findUnique as jest.Mock).mockResolvedValue(mockProject);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockAdminUser);
      (prisma.project.delete as jest.Mock).mockResolvedValue({});

      const service = new ProjectService();
      await service.deleteProject("project-1", "admin-1");

      expect(prisma.project.delete).toHaveBeenCalledWith({
        where: { id: "project-1" },
      });
    });

    it("debe rechazar eliminación sin permisos", async () => {
      const mockProject = {
        id: "project-1",
      };

      const mockUser = {
        id: "user-1",
        role: "CLI1",
      };

      (prisma.project.findUnique as jest.Mock).mockResolvedValue(mockProject);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const service = new ProjectService();

      await expect(service.deleteProject("project-1", "user-1")).rejects.toThrow(
        "Solo administradores pueden eliminar proyectos"
      );
    });
  });

  describe("createMilestone", () => {
    it("debe crear hito exitosamente", async () => {
      const mockMilestone = {
        id: "milestone-1",
        projectId: "project-1",
        name: "Hito 1",
        status: MilestoneStatus.PENDING,
      };

      (prisma.projectMilestone.create as jest.Mock).mockResolvedValue(mockMilestone);

      const service = new ProjectService();
      const result = await service.createMilestone({
        projectId: "project-1",
        name: "Hito 1",
      });

      expect(result).toEqual(mockMilestone);
      expect(prisma.projectMilestone.create).toHaveBeenCalled();
    });
  });

  describe("updateMilestone", () => {
    it("debe actualizar hito exitosamente", async () => {
      const mockMilestone = {
        id: "milestone-1",
        name: "Hito original",
      };

      const mockUpdatedMilestone = {
        id: "milestone-1",
        name: "Hito actualizado",
      };

      (prisma.projectMilestone.findUnique as jest.Mock).mockResolvedValue(mockMilestone);
      (prisma.projectMilestone.update as jest.Mock).mockResolvedValue(mockUpdatedMilestone);

      const service = new ProjectService();
      const result = await service.updateMilestone("milestone-1", {
        name: "Hito actualizado",
      });

      expect(result).toEqual(mockUpdatedMilestone);
    });

    it("debe rechazar actualización si hito no existe", async () => {
      (prisma.projectMilestone.findUnique as jest.Mock).mockResolvedValue(null);

      const service = new ProjectService();

      await expect(
        service.updateMilestone("milestone-1", { name: "Nuevo nombre" })
      ).rejects.toThrow("Hito no encontrado");
    });
  });

  describe("completeMilestone", () => {
    it("debe completar hito exitosamente", async () => {
      const mockMilestone = {
        id: "milestone-1",
        status: MilestoneStatus.PENDING,
      };

      const mockCompletedMilestone = {
        id: "milestone-1",
        status: MilestoneStatus.COMPLETED,
        completedAt: new Date(),
      };

      (prisma.projectMilestone.findUnique as jest.Mock).mockResolvedValue(mockMilestone);
      (prisma.projectMilestone.update as jest.Mock).mockResolvedValue(mockCompletedMilestone);

      const service = new ProjectService();
      const result = await service.completeMilestone("milestone-1");

      expect(result.status).toBe(MilestoneStatus.COMPLETED);
      expect(result.completedAt).toBeDefined();
    });
  });

  describe("scheduleMeeting", () => {
    it("debe agendar reunión exitosamente", async () => {
      const mockMeeting = {
        id: "meeting-1",
        projectId: "project-1",
        title: "Reunión de seguimiento",
        status: MeetingStatus.SCHEDULED,
      };

      (prisma.meeting.create as jest.Mock).mockResolvedValue(mockMeeting);

      const service = new ProjectService();
      const result = await service.scheduleMeeting({
        projectId: "project-1",
        title: "Reunión de seguimiento",
        scheduledAt: new Date(),
        duration: 60,
      });

      expect(result).toEqual(mockMeeting);
      expect(prisma.meeting.create).toHaveBeenCalled();
    });
  });

  describe("getProjectStats", () => {
    it("debe obtener estadísticas de proyectos", async () => {
      (prisma.project.count as jest.Mock).mockResolvedValue(10);
      (prisma.project.groupBy as jest.Mock).mockResolvedValue([
        { status: ProjectStatus.PLANNING, _count: { status: 5 } },
        { status: ProjectStatus.IN_PROGRESS, _count: { status: 3 } },
      ]);

      const service = new ProjectService();
      const result = await service.getProjectStats();

      expect(result.totalProjects).toBe(10);
      expect(result.projectsByStatus).toBeDefined();
    });
  });

  describe("getUserProjects", () => {
    it("debe obtener proyectos de usuario", async () => {
      const mockProjects = [
        {
          id: "project-1",
          userId: "user-1",
          name: "Proyecto 1",
        },
      ];

      (prisma.project.findMany as jest.Mock).mockResolvedValue(mockProjects);

      const service = new ProjectService();
      const result = await service.getUserProjects("user-1");

      expect(result).toEqual(mockProjects);
      expect(prisma.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: "user-1" },
        })
      );
    });
  });

  describe("searchProjects", () => {
    it("debe buscar proyectos por query", async () => {
      const mockProjects = [
        {
          id: "project-1",
          name: "Proyecto de prueba",
        },
      ];

      (prisma.project.findMany as jest.Mock).mockResolvedValue(mockProjects);

      const service = new ProjectService();
      const result = await service.searchProjects("prueba");

      expect(result).toEqual(mockProjects);
      expect(prisma.project.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.any(Array),
          }),
        })
      );
    });
  });
});
