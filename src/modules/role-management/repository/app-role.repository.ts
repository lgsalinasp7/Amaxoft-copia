/**
 * Repositorio para AppRole
 *
 * Gestiona las operaciones de base de datos para los roles de aplicación.
 */

import { prisma } from "@/lib/prisma";
import type {
  AppRoleDTO,
  AppRoleWithPermissions,
  CreateAppRoleDTO,
  UpdateAppRoleDTO,
  AppRoleFilters,
} from "../types";

export class AppRoleRepository {
  /**
   * Obtener roles por filtros
   */
  async findAll(filters: AppRoleFilters = {}): Promise<AppRoleWithPermissions[]> {
    const where: any = {};

    if (filters.appTypeId) {
      where.appTypeId = filters.appTypeId;
    }

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    if (filters.isSystem !== undefined) {
      where.isSystem = filters.isSystem;
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: "insensitive" } },
        { displayName: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const roles = await prisma.appRole.findMany({
      where,
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        appTypeConfig: {
          select: {
            appType: true,
            name: true,
          },
        },
      },
      orderBy: { level: "desc" },
    });

    return roles as unknown as AppRoleWithPermissions[];
  }

  /**
   * Obtener roles por tipo de app
   */
  async findByAppType(appTypeId: string, activeOnly = true): Promise<AppRoleWithPermissions[]> {
    const where: any = { appTypeId };
    if (activeOnly) {
      where.isActive = true;
    }

    const roles = await prisma.appRole.findMany({
      where,
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        appTypeConfig: {
          select: {
            appType: true,
            name: true,
          },
        },
      },
      orderBy: { level: "desc" },
    });

    return roles as unknown as AppRoleWithPermissions[];
  }

  /**
   * Obtener un rol por ID
   */
  async findById(id: string): Promise<AppRoleWithPermissions | null> {
    const role = await prisma.appRole.findUnique({
      where: { id },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        appTypeConfig: {
          select: {
            appType: true,
            name: true,
          },
        },
      },
    });

    return role as unknown as AppRoleWithPermissions | null;
  }

  /**
   * Obtener un rol por nombre y tipo de app
   */
  async findByName(appTypeId: string, name: string): Promise<AppRoleWithPermissions | null> {
    const role = await prisma.appRole.findUnique({
      where: {
        appTypeId_name: { appTypeId, name },
      },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        appTypeConfig: {
          select: {
            appType: true,
            name: true,
          },
        },
      },
    });

    return role as unknown as AppRoleWithPermissions | null;
  }

  /**
   * Obtener el rol por defecto de un tipo de app
   */
  async findDefault(appTypeId: string): Promise<AppRoleWithPermissions | null> {
    const role = await prisma.appRole.findFirst({
      where: {
        appTypeId,
        isDefault: true,
        isActive: true,
      },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        appTypeConfig: {
          select: {
            appType: true,
            name: true,
          },
        },
      },
    });

    return role as unknown as AppRoleWithPermissions | null;
  }

  /**
   * Crear un nuevo rol
   */
  async create(data: CreateAppRoleDTO): Promise<AppRoleDTO> {
    // Si este rol será default, quitar el default de otros
    if (data.isDefault) {
      await prisma.appRole.updateMany({
        where: { appTypeId: data.appTypeId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const role = await prisma.appRole.create({
      data: {
        appTypeId: data.appTypeId,
        name: data.name.toUpperCase(),
        displayName: data.displayName,
        description: data.description,
        level: data.level ?? 0,
        isDefault: data.isDefault ?? false,
        isSystem: data.isSystem ?? false,
      },
    });

    return role as AppRoleDTO;
  }

  /**
   * Actualizar un rol
   */
  async update(id: string, data: UpdateAppRoleDTO): Promise<AppRoleDTO> {
    // Si este rol será default, quitar el default de otros
    if (data.isDefault) {
      const role = await prisma.appRole.findUnique({ where: { id } });
      if (role) {
        await prisma.appRole.updateMany({
          where: { appTypeId: role.appTypeId, isDefault: true, id: { not: id } },
          data: { isDefault: false },
        });
      }
    }

    const updated = await prisma.appRole.update({
      where: { id },
      data: {
        ...data,
        name: data.name?.toUpperCase(),
      },
    });

    return updated as AppRoleDTO;
  }

  /**
   * Eliminar un rol (soft delete - desactivar)
   */
  async delete(id: string): Promise<void> {
    const role = await prisma.appRole.findUnique({ where: { id } });
    
    if (role?.isSystem) {
      throw new Error("No se puede eliminar un rol de sistema");
    }

    await prisma.appRole.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * Verificar si existe un rol
   */
  async exists(appTypeId: string, name: string): Promise<boolean> {
    const count = await prisma.appRole.count({
      where: { appTypeId, name: name.toUpperCase() },
    });
    return count > 0;
  }

  /**
   * Contar usuarios con un rol específico
   */
  async countUsersWithRole(roleId: string): Promise<number> {
    const count = await prisma.tenantUserAccess.count({
      where: { appRoleId: roleId, isActive: true },
    });
    return count;
  }
}

export const appRoleRepository = new AppRoleRepository();
