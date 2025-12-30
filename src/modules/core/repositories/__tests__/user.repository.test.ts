/**
 * Tests unitarios para user.repository.ts
 * Valida queries especificas de usuarios
 */

import { UserRepository } from "../user.repository";
import { PrismaClient, UserRole } from "@prisma/client";

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
  },
} as unknown as PrismaClient;

describe("UserRepository", () => {
  let repository: UserRepository;

  beforeEach(() => {
    repository = new UserRepository(mockPrisma);
    jest.clearAllMocks();
  });

  describe("findByEmail", () => {
    it("debe buscar usuario por email en minusculas", async () => {
      const mockUser = { id: "user-1", email: "test@example.com" };
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await repository.findByEmail("TEST@EXAMPLE.COM");

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: "test@example.com" },
      });
      expect(result).toEqual(mockUser);
    });

    it("debe retornar null si no encuentra usuario", async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await repository.findByEmail("nonexistent@example.com");

      expect(result).toBeNull();
    });
  });

  describe("findByEmailWithMembership", () => {
    it("debe buscar usuario con membresia incluida", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        membership: { id: "membership-1" },
        currentMembership: { id: "membership-1" },
      };
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await repository.findByEmailWithMembership("test@example.com");

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: "test@example.com" },
        include: {
          membership: true,
          currentMembership: true,
        },
      });
      expect(result).toEqual(mockUser);
    });
  });

  describe("findByCustomId", () => {
    it("debe buscar usuario por customId", async () => {
      const mockUser = { id: "user-1", customId: "USST-001" };
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await repository.findByCustomId("USST-001");

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { customId: "USST-001" },
      });
      expect(result).toEqual(mockUser);
    });
  });

  describe("findByPhone", () => {
    it("debe buscar usuario por telefono en perfil", async () => {
      const mockUser = {
        id: "user-1",
        profile: { phone: "3001234567" },
      };
      (mockPrisma.user.findFirst as jest.Mock).mockResolvedValue(mockUser);

      const result = await repository.findByPhone("3001234567");

      expect(mockPrisma.user.findFirst).toHaveBeenCalledWith({
        where: {
          profile: {
            phone: "3001234567",
          },
        },
        include: {
          profile: true,
        },
      });
      expect(result).toEqual(mockUser);
    });
  });

  describe("findByRole", () => {
    it("debe buscar usuarios por rol ordenados por fecha", async () => {
      const mockUsers = [
        { id: "user-1", role: UserRole.USST },
        { id: "user-2", role: UserRole.USST },
      ];
      (mockPrisma.user.findMany as jest.Mock).mockResolvedValue(mockUsers);

      const result = await repository.findByRole(UserRole.USST);

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        where: { role: UserRole.USST },
        orderBy: { createdAt: "desc" },
      });
      expect(result).toEqual(mockUsers);
    });
  });

  describe("Herencia de BaseRepository", () => {
    it("debe tener acceso a metodos de BaseRepository", async () => {
      const mockUser = { id: "user-1", email: "test@example.com" };
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await repository.findById("user-1");

      expect(result).toEqual(mockUser);
    });
  });
});

