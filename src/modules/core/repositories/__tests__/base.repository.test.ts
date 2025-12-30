/**
 * Tests unitarios para base.repository.ts
 * Valida operaciones CRUD base del repositorio
 */

import { BaseRepository, FindManyOptions, PaginatedResult } from "../base.repository";
import { PrismaClient } from "@prisma/client";

// Mock de Prisma
const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    createMany: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
    count: jest.fn(),
    upsert: jest.fn(),
  },
} as unknown as PrismaClient;

// Implementacion concreta para testing
class TestRepository extends BaseRepository<
  { id: string; name: string },
  { name: string },
  { name: string }
> {
  protected modelName = "user";

  constructor(prisma: PrismaClient) {
    super(prisma);
  }
}

describe("BaseRepository", () => {
  let repository: TestRepository;

  beforeEach(() => {
    repository = new TestRepository(mockPrisma);
    jest.clearAllMocks();
  });

  describe("findById", () => {
    it("debe buscar registro por ID", async () => {
      const mockUser = { id: "user-1", name: "Test User" };
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await repository.findById("user-1");

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: "user-1" },
      });
      expect(result).toEqual(mockUser);
    });

    it("debe incluir relaciones si se especifican", async () => {
      const include = { profile: true };
      await repository.findById("user-1", include);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: "user-1" },
        include,
      });
    });

    it("debe retornar null si no encuentra registro", async () => {
      (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await repository.findById("non-existent");

      expect(result).toBeNull();
    });
  });

  describe("findMany", () => {
    it("debe buscar multiples registros sin filtros", async () => {
      const mockUsers = [
        { id: "user-1", name: "User 1" },
        { id: "user-2", name: "User 2" },
      ];
      (mockPrisma.user.findMany as jest.Mock).mockResolvedValue(mockUsers);

      const result = await repository.findMany();

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({});
      expect(result).toEqual(mockUsers);
    });

    it("debe aplicar filtros where", async () => {
      const options: FindManyOptions = {
        where: { name: "Test" },
      };
      await repository.findMany(options);

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        where: { name: "Test" },
      });
    });

    it("debe aplicar ordenamiento", async () => {
      const options: FindManyOptions = {
        orderBy: { name: "asc" },
      };
      await repository.findMany(options);

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        orderBy: { name: "asc" },
      });
    });

    it("debe aplicar paginacion con take y skip", async () => {
      const options: FindManyOptions = {
        take: 10,
        skip: 20,
      };
      await repository.findMany(options);

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        take: 10,
        skip: 20,
      });
    });

    it("debe aplicar include", async () => {
      const options: FindManyOptions = {
        include: { profile: true },
      };
      await repository.findMany(options);

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        include: { profile: true },
      });
    });

    it("debe aplicar select", async () => {
      const options: FindManyOptions = {
        select: { id: true, name: true },
      };
      await repository.findMany(options);

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        select: { id: true, name: true },
      });
    });
  });

  describe("findManyPaginated", () => {
    it("debe retornar resultados paginados", async () => {
      const mockUsers = [{ id: "user-1", name: "User 1" }];
      (mockPrisma.user.findMany as jest.Mock).mockResolvedValue(mockUsers);
      (mockPrisma.user.count as jest.Mock).mockResolvedValue(25);

      const result = await repository.findManyPaginated({
        page: 2,
        pageSize: 10,
      });

      expect(result).toEqual({
        data: mockUsers,
        total: 25,
        page: 2,
        pageSize: 10,
        totalPages: 3,
        hasMore: true,
      });
    });

    it("debe usar valores por defecto para paginacion", async () => {
      (mockPrisma.user.findMany as jest.Mock).mockResolvedValue([]);
      (mockPrisma.user.count as jest.Mock).mockResolvedValue(0);

      const result = await repository.findManyPaginated({});

      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(10);
      expect(result.totalPages).toBe(0);
    });

    it("debe calcular hasMore correctamente", async () => {
      (mockPrisma.user.findMany as jest.Mock).mockResolvedValue([]);
      (mockPrisma.user.count as jest.Mock).mockResolvedValue(10);

      const result = await repository.findManyPaginated({
        page: 1,
        pageSize: 10,
      });

      expect(result.hasMore).toBe(false);

      const result2 = await repository.findManyPaginated({
        page: 1,
        pageSize: 5,
      });

      expect(result2.hasMore).toBe(true);
    });
  });

  describe("findFirst", () => {
    it("debe buscar primer registro que coincida", async () => {
      const mockUser = { id: "user-1", name: "Test" };
      (mockPrisma.user.findFirst as jest.Mock).mockResolvedValue(mockUser);

      const result = await repository.findFirst({ name: "Test" });

      expect(mockPrisma.user.findFirst).toHaveBeenCalledWith({
        where: { name: "Test" },
      });
      expect(result).toEqual(mockUser);
    });

    it("debe incluir relaciones si se especifican", async () => {
      await repository.findFirst({ name: "Test" }, { profile: true });

      expect(mockPrisma.user.findFirst).toHaveBeenCalledWith({
        where: { name: "Test" },
        include: { profile: true },
      });
    });
  });

  describe("create", () => {
    it("debe crear nuevo registro", async () => {
      const createData = { name: "New User" };
      const mockCreated = { id: "user-1", name: "New User" };
      (mockPrisma.user.create as jest.Mock).mockResolvedValue(mockCreated);

      const result = await repository.create(createData);

      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: createData,
      });
      expect(result).toEqual(mockCreated);
    });

    it("debe incluir relaciones si se especifican", async () => {
      await repository.create({ name: "Test" }, { profile: true });

      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: { name: "Test" },
        include: { profile: true },
      });
    });
  });

  describe("createMany", () => {
    it("debe crear multiples registros", async () => {
      const createData = [{ name: "User 1" }, { name: "User 2" }];
      (mockPrisma.user.createMany as jest.Mock).mockResolvedValue({ count: 2 });

      const result = await repository.createMany(createData);

      expect(mockPrisma.user.createMany).toHaveBeenCalledWith({
        data: createData,
        skipDuplicates: true,
      });
      expect(result.count).toBe(2);
    });
  });

  describe("update", () => {
    it("debe actualizar registro por ID", async () => {
      const updateData = { name: "Updated Name" };
      const mockUpdated = { id: "user-1", name: "Updated Name" };
      (mockPrisma.user.update as jest.Mock).mockResolvedValue(mockUpdated);

      const result = await repository.update("user-1", updateData);

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: "user-1" },
        data: updateData,
      });
      expect(result).toEqual(mockUpdated);
    });

    it("debe incluir relaciones si se especifican", async () => {
      await repository.update("user-1", { name: "Test" }, { profile: true });

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: "user-1" },
        data: { name: "Test" },
        include: { profile: true },
      });
    });
  });

  describe("updateMany", () => {
    it("debe actualizar multiples registros", async () => {
      const where = { name: "Old Name" };
      const updateData = { name: "New Name" };
      (mockPrisma.user.updateMany as jest.Mock).mockResolvedValue({ count: 5 });

      const result = await repository.updateMany(where, updateData);

      expect(mockPrisma.user.updateMany).toHaveBeenCalledWith({
        where,
        data: updateData,
      });
      expect(result.count).toBe(5);
    });
  });

  describe("delete", () => {
    it("debe eliminar registro por ID", async () => {
      const mockDeleted = { id: "user-1", name: "Deleted" };
      (mockPrisma.user.delete as jest.Mock).mockResolvedValue(mockDeleted);

      const result = await repository.delete("user-1");

      expect(mockPrisma.user.delete).toHaveBeenCalledWith({
        where: { id: "user-1" },
      });
      expect(result).toEqual(mockDeleted);
    });
  });

  describe("deleteMany", () => {
    it("debe eliminar multiples registros", async () => {
      const where = { name: "To Delete" };
      (mockPrisma.user.deleteMany as jest.Mock).mockResolvedValue({ count: 3 });

      const result = await repository.deleteMany(where);

      expect(mockPrisma.user.deleteMany).toHaveBeenCalledWith({
        where,
      });
      expect(result.count).toBe(3);
    });
  });

  describe("count", () => {
    it("debe contar todos los registros sin filtro", async () => {
      (mockPrisma.user.count as jest.Mock).mockResolvedValue(10);

      const result = await repository.count();

      expect(mockPrisma.user.count).toHaveBeenCalledWith({});
      expect(result).toBe(10);
    });

    it("debe contar registros con filtro", async () => {
      const where = { name: "Test" };
      (mockPrisma.user.count as jest.Mock).mockResolvedValue(5);

      const result = await repository.count(where);

      expect(mockPrisma.user.count).toHaveBeenCalledWith({ where });
      expect(result).toBe(5);
    });
  });

  describe("exists", () => {
    it("debe retornar true si existe registro", async () => {
      (mockPrisma.user.count as jest.Mock).mockResolvedValue(1);

      const result = await repository.exists({ name: "Test" });

      expect(result).toBe(true);
    });

    it("debe retornar false si no existe registro", async () => {
      (mockPrisma.user.count as jest.Mock).mockResolvedValue(0);

      const result = await repository.exists({ name: "Non-existent" });

      expect(result).toBe(false);
    });
  });

  describe("upsert", () => {
    it("debe crear o actualizar registro", async () => {
      const where = { id: "user-1" };
      const create = { name: "New User" };
      const update = { name: "Updated User" };
      const mockResult = { id: "user-1", name: "Updated User" };
      (mockPrisma.user.upsert as jest.Mock).mockResolvedValue(mockResult);

      const result = await repository.upsert(where, create, update);

      expect(mockPrisma.user.upsert).toHaveBeenCalledWith({
        where,
        create,
        update,
      });
      expect(result).toEqual(mockResult);
    });
  });
});
