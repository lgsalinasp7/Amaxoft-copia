/**
 * Repositorio para AppTypeConfig
 *
 * Gestiona las operaciones de base de datos para la configuración de tipos de app.
 */

import { prisma } from "@/lib/prisma";
import type {
  AppTypeConfigDTO,
  AppTypeConfigWithRoles,
  CreateAppTypeConfigDTO,
  UpdateAppTypeConfigDTO,
  AppTypeConfigFilters,
} from "../types";

export class AppTypeConfigRepository {
  /**
   * Obtener todos los tipos de app
   */
  async findAll(filters: AppTypeConfigFilters = {}): Promise<AppTypeConfigWithRoles[]> {
    const where: any = {};

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: "insensitive" } },
        { appType: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const configs = await prisma.appTypeConfig.findMany({
      where,
      include: {
        roles: {
          where: { isActive: true },
          orderBy: { level: "desc" },
        },
        _count: {
          select: {
            roles: true,
            permissions: true,
            tenants: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    return configs as unknown as AppTypeConfigWithRoles[];
  }

  /**
   * Obtener un tipo de app por ID
   */
  async findById(id: string): Promise<AppTypeConfigWithRoles | null> {
    const config = await prisma.appTypeConfig.findUnique({
      where: { id },
      include: {
        roles: {
          where: { isActive: true },
          orderBy: { level: "desc" },
        },
        _count: {
          select: {
            roles: true,
            permissions: true,
            tenants: true,
          },
        },
      },
    });

    return config as unknown as AppTypeConfigWithRoles | null;
  }

  /**
   * Obtener un tipo de app por su código (appType)
   */
  async findByAppType(appType: string): Promise<AppTypeConfigWithRoles | null> {
    const config = await prisma.appTypeConfig.findUnique({
      where: { appType },
      include: {
        roles: {
          where: { isActive: true },
          orderBy: { level: "desc" },
        },
        _count: {
          select: {
            roles: true,
            permissions: true,
            tenants: true,
          },
        },
      },
    });

    return config as unknown as AppTypeConfigWithRoles | null;
  }

  /**
   * Crear un nuevo tipo de app
   */
  async create(data: CreateAppTypeConfigDTO): Promise<AppTypeConfigDTO> {
    const config = await prisma.appTypeConfig.create({
      data: {
        appType: data.appType,
        name: data.name,
        description: data.description,
      },
    });

    return config as AppTypeConfigDTO;
  }

  /**
   * Actualizar un tipo de app
   */
  async update(id: string, data: UpdateAppTypeConfigDTO): Promise<AppTypeConfigDTO> {
    const config = await prisma.appTypeConfig.update({
      where: { id },
      data,
    });

    return config as AppTypeConfigDTO;
  }

  /**
   * Verificar si existe un tipo de app
   */
  async exists(appType: string): Promise<boolean> {
    const count = await prisma.appTypeConfig.count({
      where: { appType },
    });
    return count > 0;
  }

  /**
   * Verificar si existe un tipo de app por ID
   */
  async existsById(id: string): Promise<boolean> {
    const count = await prisma.appTypeConfig.count({
      where: { id },
    });
    return count > 0;
  }
}

export const appTypeConfigRepository = new AppTypeConfigRepository();
