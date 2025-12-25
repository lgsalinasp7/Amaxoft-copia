/**
 * Repository para acceso a datos de Productos
 *
 * Centraliza todas las operaciones CRUD sobre la tabla products
 * en la base de datos.
 */

import { prisma } from "@/lib/prisma";
import type { Product, Category, Review } from "@prisma/client";
import { BaseRepository, type PaginatedResult } from "./base.repository";

// Tipos para DTOs
export interface CreateProductDTO {
  name: string;
  sku: string;
  description: string;
  categoryId: string;
  basePrice: number;
  stock?: number;
  isActive?: boolean;
  imageThumbnail?: string;
  cardFeatures?: string;
  primaryColor?: string;
  gradientStart?: string;
  gradientEnd?: string;
  cardBackgroundStyle?: string;
  modalTitle?: string;
  modalDescription?: string;
  modalDetailedFeatures?: string;
  modalBenefits?: string;
  modalImageLarge?: string;
  modalImageGallery?: string;
  pdfEnabled?: boolean;
  pdfType?: string;
  pdfCanvaPages?: string;
  pdfSections?: string;
}

export interface UpdateProductDTO {
  name?: string;
  sku?: string;
  description?: string;
  categoryId?: string;
  basePrice?: number;
  stock?: number;
  isActive?: boolean;
  imageThumbnail?: string;
  cardFeatures?: string;
  primaryColor?: string;
  gradientStart?: string;
  gradientEnd?: string;
  cardBackgroundStyle?: string;
  modalTitle?: string;
  modalDescription?: string;
  modalDetailedFeatures?: string;
  modalBenefits?: string;
  modalImageLarge?: string;
  modalImageGallery?: string;
  pdfEnabled?: boolean;
  pdfType?: string;
  pdfCanvaPages?: string;
  pdfSections?: string;
}

export interface ProductFilters {
  categoryId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface ProductWithCategory extends Product {
  category: Pick<Category, "id" | "name">;
}

export interface ProductWithDetails extends Product {
  category: Pick<Category, "id" | "name" | "description">;
  reviews?: Array<
    Review & {
      user: {
        name: string | null;
        profilePhoto: string | null;
      };
    }
  >;
}

export class ProductRepository extends BaseRepository<Product, CreateProductDTO, UpdateProductDTO> {
  protected modelName = "product";

  constructor() {
    super(prisma as any);
  }

  /**
   * Busca productos con filtros y paginación
   */
  async findWithFilters(filters: ProductFilters): Promise<PaginatedResult<ProductWithCategory>> {
    const {
      categoryId,
      search,
      minPrice,
      maxPrice,
      isActive = true,
      page = 1,
      limit = 12,
    } = filters;

    const where: any = {};

    // Filtrar por estado activo
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    // Filtrar por categoría
    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Búsqueda por nombre, descripción o SKU
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
      ];
    }

    // Filtrar por rango de precio
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.basePrice = {};
      if (minPrice !== undefined) where.basePrice.gte = minPrice;
      if (maxPrice !== undefined) where.basePrice.lte = maxPrice;
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: products as ProductWithCategory[],
      total,
      page,
      pageSize: limit,
      totalPages,
      hasMore: page < totalPages,
    };
  }

  /**
   * Busca un producto por ID con detalles completos
   */
  async findByIdWithDetails(id: string): Promise<ProductWithDetails | null> {
    return prisma.product.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        reviews: {
          where: { isActive: true },
          include: {
            user: {
              select: {
                name: true,
                profilePhoto: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    }) as Promise<ProductWithDetails | null>;
  }

  /**
   * Busca un producto por SKU
   */
  async findBySku(sku: string): Promise<Product | null> {
    return prisma.product.findUnique({
      where: { sku },
    });
  }

  /**
   * Busca productos por categoría
   */
  async findByCategory(
    categoryId: string,
    onlyActive: boolean = true
  ): Promise<ProductWithCategory[]> {
    const where: any = { categoryId };
    if (onlyActive) {
      where.isActive = true;
    }

    return prisma.product.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { name: "asc" },
    }) as Promise<ProductWithCategory[]>;
  }

  /**
   * Crea un producto con inclusión de categoría
   */
  async createWithCategory(data: CreateProductDTO): Promise<ProductWithCategory> {
    return prisma.product.create({
      data,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }) as Promise<ProductWithCategory>;
  }

  /**
   * Actualiza un producto con inclusión de categoría
   */
  async updateWithCategory(id: string, data: UpdateProductDTO): Promise<ProductWithCategory> {
    return prisma.product.update({
      where: { id },
      data,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }) as Promise<ProductWithCategory>;
  }

  /**
   * Soft delete - marca el producto como inactivo
   */
  async softDelete(id: string): Promise<Product> {
    return prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * Reactiva un producto
   */
  async reactivate(id: string): Promise<Product> {
    return prisma.product.update({
      where: { id },
      data: { isActive: true },
    });
  }

  /**
   * Actualiza el stock de un producto
   */
  async updateStock(id: string, quantity: number): Promise<Product> {
    return prisma.product.update({
      where: { id },
      data: {
        stock: {
          increment: quantity,
        },
      },
    });
  }

  /**
   * Busca productos con stock bajo
   */
  async findLowStock(threshold: number = 10): Promise<Product[]> {
    return prisma.product.findMany({
      where: {
        isActive: true,
        stock: {
          lte: threshold,
        },
      },
      orderBy: { stock: "asc" },
    });
  }

  /**
   * Busca productos populares (más vendidos)
   */
  async findPopular(limit: number = 10): Promise<ProductWithCategory[]> {
    return prisma.product.findMany({
      where: { isActive: true },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            orderItems: true,
          },
        },
      },
      orderBy: {
        orderItems: {
          _count: "desc",
        },
      },
      take: limit,
    }) as Promise<ProductWithCategory[]>;
  }

  /**
   * Obtiene estadísticas de productos
   */
  async getStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    lowStock: number;
    byCategory: Array<{ categoryId: string; count: number }>;
  }> {
    const [total, active, inactive, lowStock, byCategory] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { isActive: true } }),
      prisma.product.count({ where: { isActive: false } }),
      prisma.product.count({
        where: {
          isActive: true,
          stock: { lte: 10 },
        },
      }),
      prisma.product.groupBy({
        by: ["categoryId"],
        _count: { id: true },
        where: { isActive: true },
      }),
    ]);

    return {
      total,
      active,
      inactive,
      lowStock,
      byCategory: byCategory.map((item) => ({
        categoryId: item.categoryId,
        count: item._count.id,
      })),
    };
  }
}

// Instancia singleton
export const productRepository = new ProductRepository();

