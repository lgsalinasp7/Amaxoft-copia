/**
 * Repository para acceso a datos de Servicios
 *
 * Centraliza todas las operaciones CRUD sobre la tabla services
 * en la base de datos.
 */

import { prisma } from "@/lib/prisma";
import type { Service, ServiceCategory, ServicePricingType } from "@prisma/client";
import { BaseRepository, type PaginatedResult } from "./base.repository";

// Tipos para DTOs
export interface CreateServiceDTO {
  name: string;
  description?: string;
  price: number;
  pricingType: ServicePricingType;
  minQuantity?: number;
  maxQuantity?: number;
  categoryId: string;
  isActive?: boolean;
}

export interface UpdateServiceDTO {
  name?: string;
  description?: string;
  price?: number;
  pricingType?: ServicePricingType;
  minQuantity?: number;
  maxQuantity?: number;
  categoryId?: string;
  isActive?: boolean;
}

export interface ServiceFilters {
  categoryId?: string;
  search?: string;
  pricingType?: ServicePricingType;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface ServiceWithCategory extends Service {
  category: Pick<ServiceCategory, "id" | "name" | "description" | "image" | "color" | "icon">;
}

export interface ServiceCategoryWithServices extends ServiceCategory {
  services: Service[];
}

// Tipo transformado para el frontend
export interface TransformedServiceCategory {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  color: string | null;
  icon: string | null;
  isActive: boolean;
  items: Array<{
    id: string;
    name: string;
    description: string | null;
    price: number;
    pricingType: ServicePricingType;
    minQuantity: number | null;
    maxQuantity: number | null;
    quantity: number;
    isActive: boolean;
  }>;
}

export class ServiceRepository extends BaseRepository<Service, CreateServiceDTO, UpdateServiceDTO> {
  protected modelName = "service";

  constructor() {
    super(prisma as any);
  }

  /**
   * Obtiene todas las categorías de servicios con sus servicios
   */
  async findAllWithCategories(
    includeInactive: boolean = false
  ): Promise<TransformedServiceCategory[]> {
    const categories = await prisma.serviceCategory.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: {
        services: {
          where: includeInactive ? {} : { isActive: true },
          orderBy: {
            name: "asc",
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    // Transformar los datos para el frontend
    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      image: category.image,
      color: category.color,
      icon: category.icon,
      isActive: category.isActive,
      items: category.services.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description,
        price: parseFloat(service.price.toString()),
        pricingType: service.pricingType,
        minQuantity: service.minQuantity,
        maxQuantity: service.maxQuantity,
        quantity: 1, // Cantidad por defecto
        isActive: service.isActive,
      })),
    }));
  }

  /**
   * Busca servicios con filtros y paginación
   */
  async findWithFilters(filters: ServiceFilters): Promise<PaginatedResult<ServiceWithCategory>> {
    const { categoryId, search, pricingType, isActive = true, page = 1, limit = 12 } = filters;

    const where: any = {};

    // Filtrar por estado activo
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    // Filtrar por categoría
    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Filtrar por tipo de precio
    if (pricingType) {
      where.pricingType = pricingType;
    }

    // Búsqueda por nombre o descripción
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [services, total] = await Promise.all([
      prisma.service.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              description: true,
              image: true,
              color: true,
              icon: true,
            },
          },
        },
        orderBy: { name: "asc" },
        skip,
        take: limit,
      }),
      prisma.service.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: services as ServiceWithCategory[],
      total,
      page,
      pageSize: limit,
      totalPages,
      hasMore: page < totalPages,
    };
  }

  /**
   * Busca un servicio por ID con detalles de categoría
   */
  async findByIdWithCategory(id: string): Promise<ServiceWithCategory | null> {
    return prisma.service.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
            image: true,
            color: true,
            icon: true,
          },
        },
      },
    }) as Promise<ServiceWithCategory | null>;
  }

  /**
   * Busca servicios por categoría
   */
  async findByCategory(
    categoryId: string,
    onlyActive: boolean = true
  ): Promise<ServiceWithCategory[]> {
    const where: any = { categoryId };
    if (onlyActive) {
      where.isActive = true;
    }

    return prisma.service.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
            image: true,
            color: true,
            icon: true,
          },
        },
      },
      orderBy: { name: "asc" },
    }) as Promise<ServiceWithCategory[]>;
  }

  /**
   * Crea un servicio con inclusión de categoría
   */
  async createWithCategory(data: CreateServiceDTO): Promise<ServiceWithCategory> {
    return prisma.service.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        pricingType: data.pricingType,
        minQuantity: data.minQuantity,
        maxQuantity: data.maxQuantity,
        categoryId: data.categoryId,
        isActive: data.isActive ?? true,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
            image: true,
            color: true,
            icon: true,
          },
        },
      },
    }) as Promise<ServiceWithCategory>;
  }

  /**
   * Actualiza un servicio con inclusión de categoría
   */
  async updateWithCategory(id: string, data: UpdateServiceDTO): Promise<ServiceWithCategory> {
    return prisma.service.update({
      where: { id },
      data,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
            image: true,
            color: true,
            icon: true,
          },
        },
      },
    }) as Promise<ServiceWithCategory>;
  }

  /**
   * Soft delete - marca el servicio como inactivo
   */
  async softDelete(id: string): Promise<Service> {
    return prisma.service.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * Reactiva un servicio
   */
  async reactivate(id: string): Promise<Service> {
    return prisma.service.update({
      where: { id },
      data: { isActive: true },
    });
  }

  /**
   * Obtiene estadísticas de servicios
   */
  async getStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    byCategory: Array<{ categoryId: string; categoryName: string; count: number }>;
    byPricingType: Array<{ pricingType: ServicePricingType; count: number }>;
  }> {
    const [total, active, inactive, byCategory, byPricingType] = await Promise.all([
      prisma.service.count(),
      prisma.service.count({ where: { isActive: true } }),
      prisma.service.count({ where: { isActive: false } }),
      prisma.service.groupBy({
        by: ["categoryId"],
        _count: { id: true },
        where: { isActive: true },
      }),
      prisma.service.groupBy({
        by: ["pricingType"],
        _count: { id: true },
        where: { isActive: true },
      }),
    ]);

    // Obtener nombres de categorías
    const categoryIds = byCategory.map((item) => item.categoryId);
    const categories = await prisma.serviceCategory.findMany({
      where: { id: { in: categoryIds } },
      select: { id: true, name: true },
    });

    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

    return {
      total,
      active,
      inactive,
      byCategory: byCategory.map((item) => ({
        categoryId: item.categoryId,
        categoryName: categoryMap.get(item.categoryId) || "Sin categoría",
        count: item._count.id,
      })),
      byPricingType: byPricingType.map((item) => ({
        pricingType: item.pricingType,
        count: item._count.id,
      })),
    };
  }

  // ============================================
  // MÉTODOS PARA CATEGORÍAS DE SERVICIOS
  // ============================================

  /**
   * Verifica si una categoría de servicio existe
   */
  async categoryExists(categoryId: string): Promise<boolean> {
    const category = await prisma.serviceCategory.findUnique({
      where: { id: categoryId },
    });
    return category !== null;
  }

  /**
   * Obtiene una categoría de servicio por ID
   */
  async findCategoryById(categoryId: string): Promise<ServiceCategory | null> {
    return prisma.serviceCategory.findUnique({
      where: { id: categoryId },
    });
  }

  /**
   * Lista todas las categorías de servicios
   */
  async findAllCategories(onlyActive: boolean = true): Promise<ServiceCategory[]> {
    return prisma.serviceCategory.findMany({
      where: onlyActive ? { isActive: true } : {},
      orderBy: { name: "asc" },
    });
  }
}

// Instancia singleton
export const serviceRepository = new ServiceRepository();

