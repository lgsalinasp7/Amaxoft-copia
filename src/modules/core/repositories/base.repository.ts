/**
 * Repositorio Base Abstracto
 *
 * Proporciona operaciones CRUD comunes para todos los repositorios.
 * Los repositorios específicos extienden esta clase.
 */

import type { PrismaClient } from "@prisma/client";

export interface FindManyOptions<T = unknown> {
  where?: Partial<T>;
  orderBy?: Record<string, "asc" | "desc">;
  take?: number;
  skip?: number;
  include?: Record<string, boolean | Record<string, boolean>>;
  select?: Record<string, boolean>;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
}

export abstract class BaseRepository<
  TEntity,
  TCreateDTO = Partial<TEntity>,
  TUpdateDTO = Partial<TEntity>,
> {
  protected abstract modelName: string;

  constructor(protected prisma: PrismaClient) {}

  /**
   * Obtiene el modelo de Prisma dinámicamente
   */
  protected get model(): any {
    return (this.prisma as any)[this.modelName];
  }

  /**
   * Busca un registro por ID
   */
  async findById(id: string, include?: Record<string, boolean>): Promise<TEntity | null> {
    return this.model.findUnique({
      where: { id },
      ...(include && { include }),
    });
  }

  /**
   * Busca múltiples registros con filtros opcionales
   */
  async findMany(options: FindManyOptions<TEntity> = {}): Promise<TEntity[]> {
    const { where, orderBy, take, skip, include, select } = options;

    return this.model.findMany({
      ...(where && { where }),
      ...(orderBy && { orderBy }),
      ...(take && { take }),
      ...(skip && { skip }),
      ...(include && { include }),
      ...(select && { select }),
    });
  }

  /**
   * Busca múltiples registros con paginación
   */
  async findManyPaginated(
    options: FindManyOptions<TEntity> & { page?: number; pageSize?: number }
  ): Promise<PaginatedResult<TEntity>> {
    const { page = 1, pageSize = 10, ...findOptions } = options;
    const skip = (page - 1) * pageSize;

    const [data, total] = await Promise.all([
      this.findMany({ ...findOptions, take: pageSize, skip }),
      this.count(findOptions.where),
    ]);

    const totalPages = Math.ceil(total / pageSize);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages,
      hasMore: page < totalPages,
    };
  }

  /**
   * Busca el primer registro que coincida con el filtro
   */
  async findFirst(
    where: Partial<TEntity>,
    include?: Record<string, boolean>
  ): Promise<TEntity | null> {
    return this.model.findFirst({
      where,
      ...(include && { include }),
    });
  }

  /**
   * Crea un nuevo registro
   */
  async create(data: TCreateDTO, include?: Record<string, boolean>): Promise<TEntity> {
    return this.model.create({
      data,
      ...(include && { include }),
    });
  }

  /**
   * Crea múltiples registros
   */
  async createMany(data: TCreateDTO[]): Promise<{ count: number }> {
    return this.model.createMany({
      data,
      skipDuplicates: true,
    });
  }

  /**
   * Actualiza un registro por ID
   */
  async update(id: string, data: TUpdateDTO, include?: Record<string, boolean>): Promise<TEntity> {
    return this.model.update({
      where: { id },
      data,
      ...(include && { include }),
    });
  }

  /**
   * Actualiza múltiples registros
   */
  async updateMany(where: Partial<TEntity>, data: TUpdateDTO): Promise<{ count: number }> {
    return this.model.updateMany({
      where,
      data,
    });
  }

  /**
   * Elimina un registro por ID
   */
  async delete(id: string): Promise<TEntity> {
    return this.model.delete({
      where: { id },
    });
  }

  /**
   * Elimina múltiples registros
   */
  async deleteMany(where: Partial<TEntity>): Promise<{ count: number }> {
    return this.model.deleteMany({
      where,
    });
  }

  /**
   * Cuenta registros con filtro opcional
   */
  async count(where?: Partial<TEntity>): Promise<number> {
    return this.model.count({
      ...(where && { where }),
    });
  }

  /**
   * Verifica si existe un registro
   */
  async exists(where: Partial<TEntity>): Promise<boolean> {
    const count = await this.count(where);
    return count > 0;
  }

  /**
   * Busca o crea un registro
   */
  async upsert(
    where: Partial<TEntity>,
    create: TCreateDTO,
    update: TUpdateDTO
  ): Promise<TEntity> {
    return this.model.upsert({
      where,
      create,
      update,
    });
  }
}

export default BaseRepository;

