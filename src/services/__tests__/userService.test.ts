/**
 * Tests unitarios para userService.ts
 * Valida logica critica de usuarios
 */

import { UserService } from "../userService";
import { prisma } from "@/lib/prisma";
import { UserRole, UserType, DocumentType, TaxRegime } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    userIdSequence: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    debug: jest.fn(),
    info: jest.fn(),
    error: jest.fn(),
  },
}));

describe("UserService", () => {
  let service: UserService;

  beforeEach(() => {
    service = new UserService();
    jest.clearAllMocks();
  });

  describe("generateCustomId", () => {
    it("debe generar customId con formato correcto", async () => {
      (prisma.userIdSequence.findUnique as jest.Mock).mockResolvedValue({
        rolePrefix: UserRole.USST,
        lastNumber: 5,
      });
      (prisma.userIdSequence.update as jest.Mock).mockResolvedValue({});

      const result = await service.generateCustomId(UserRole.USST);

      expect(result).toBe("USST-000006");
      expect(prisma.userIdSequence.update).toHaveBeenCalledWith({
        where: { rolePrefix: UserRole.USST },
        data: { lastNumber: 6 },
      });
    });

    it("debe lanzar error si secuencia no existe", async () => {
      (prisma.userIdSequence.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.generateCustomId(UserRole.USST)).rejects.toThrow(
        "Secuencia no encontrada"
      );
    });

    it("debe mantener formato de 6 digitos", async () => {
      (prisma.userIdSequence.findUnique as jest.Mock).mockResolvedValue({
        rolePrefix: UserRole.USPR,
        lastNumber: 999999,
      });
      (prisma.userIdSequence.update as jest.Mock).mockResolvedValue({});

      const result = await service.generateCustomId(UserRole.USPR);

      expect(result).toBe("USPR-1000000");
      expect(result.split("-")[1].length).toBeGreaterThanOrEqual(6);
    });
  });

  describe("getUserById", () => {
    it("debe retornar usuario si existe", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        name: "Test User",
        role: UserRole.USST,
        profile: null,
        advisor: null,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.getUserById("user-1");

      expect(result).toEqual(mockUser);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: "user-1" },
        include: {
          profile: true,
          advisor: true,
        },
      });
    });

    it("debe retornar null si usuario no existe", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await service.getUserById("non-existent");

      expect(result).toBeNull();
    });
  });

  describe("getUserByCustomId", () => {
    it("debe retornar usuario por customId", async () => {
      const mockUser = {
        id: "user-1",
        customId: "USST-001",
        email: "test@example.com",
        profile: null,
        advisor: null,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.getUserByCustomId("USST-001");

      expect(result).toEqual(mockUser);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { customId: "USST-001" },
        include: {
          profile: true,
          advisor: true,
        },
      });
    });
  });

  describe("getUserByEmail", () => {
    it("debe retornar usuario por email", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        profile: null,
        advisor: null,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.getUserByEmail("test@example.com");

      expect(result).toEqual(mockUser);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: "test@example.com" },
        include: {
          profile: true,
          advisor: true,
        },
      });
    });
  });

  describe("getUsers", () => {
    it("debe listar usuarios con paginacion", async () => {
      const mockUsers = [
        {
          id: "user-1",
          email: "test1@example.com",
          profile: null,
          advisor: null,
        },
        {
          id: "user-2",
          email: "test2@example.com",
          profile: null,
          advisor: null,
        },
      ];

      (prisma.user.findMany as jest.Mock).mockResolvedValue(mockUsers);
      (prisma.user.count as jest.Mock).mockResolvedValue(20);

      const result = await service.getUsers({ page: 1, limit: 10 });

      expect(result.users).toHaveLength(2);
      expect(result.total).toBe(20);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(2);
    });

    it("debe aplicar filtro por rol", async () => {
      (prisma.user.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.user.count as jest.Mock).mockResolvedValue(0);

      await service.getUsers({ role: UserRole.USST });

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            role: UserRole.USST,
          }),
        })
      );
    });

    it("debe aplicar busqueda", async () => {
      (prisma.user.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.user.count as jest.Mock).mockResolvedValue(0);

      await service.getUsers({ search: "test" });

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              expect.objectContaining({ name: expect.anything() }),
              expect.objectContaining({ email: expect.anything() }),
            ]),
          }),
        })
      );
    });
  });
});
