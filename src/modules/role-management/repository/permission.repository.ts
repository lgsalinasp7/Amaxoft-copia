/**
 * Repositorio para Permission
 *
 * Gestiona las operaciones de base de datos para los permisos.
 */

import { prisma } from "@/lib/prisma";
import type {
  PermissionDTO,
  CreatePermissionDTO,
  PermissionFilters,
  PermissionsByModule,
  AssignPermissionsDTO,
  RolePermissionDTO,
} from "../types";

export class PermissionRepository {
  /**
   * Obtener permisos por filtros
   */
  async findAll(filters: PermissionFilters = {}): Promise<PermissionDTO[]> {
    const where: any = {};

    if (filters.appTypeId) {
      where.appTypeId = filters.appTypeId;
    }

    if (filters.module) {
      where.module = filters.module;
    }

    if (filters.search) {
      where.OR = [
        { code: { contains: filters.search, mode: "insensitive" } },
        { name: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const permissions = await prisma.permission.findMany({
      where,
      orderBy: [{ module: "asc" }, { code: "asc" }],
    });

    return permissions as PermissionDTO[];
  }

  /**
   * Obtener permisos agrupados por módulo
   */
  async findByAppTypeGroupedByModule(appTypeId: string): Promise<PermissionsByModule[]> {
    const permissions = await prisma.permission.findMany({
      where: { appTypeId },
      orderBy: [{ module: "asc" }, { code: "asc" }],
    });

    // Agrupar por módulo
    const grouped = permissions.reduce((acc, perm) => {
      const existing = acc.find((g) => g.module === perm.module);
      if (existing) {
        existing.permissions.push(perm as PermissionDTO);
      } else {
        acc.push({
          module: perm.module,
          permissions: [perm as PermissionDTO],
        });
      }
      return acc;
    }, [] as PermissionsByModule[]);

    return grouped;
  }

  /**
   * Obtener un permiso por ID
   */
  async findById(id: string): Promise<PermissionDTO | null> {
    const permission = await prisma.permission.findUnique({
      where: { id },
    });

    return permission as PermissionDTO | null;
  }

  /**
   * Obtener un permiso por código
   */
  async findByCode(appTypeId: string, code: string): Promise<PermissionDTO | null> {
    const permission = await prisma.permission.findUnique({
      where: {
        appTypeId_code: { appTypeId, code },
      },
    });

    return permission as PermissionDTO | null;
  }

  /**
   * Crear un nuevo permiso
   */
  async create(data: CreatePermissionDTO): Promise<PermissionDTO> {
    const permission = await prisma.permission.create({
      data: {
        appTypeId: data.appTypeId,
        code: data.code,
        name: data.name,
        description: data.description,
        module: data.module,
      },
    });

    return permission as PermissionDTO;
  }

  /**
   * Crear múltiples permisos
   */
  async createMany(data: CreatePermissionDTO[]): Promise<number> {
    const result = await prisma.permission.createMany({
      data: data.map((d) => ({
        appTypeId: d.appTypeId,
        code: d.code,
        name: d.name,
        description: d.description,
        module: d.module,
      })),
      skipDuplicates: true,
    });

    return result.count;
  }

  /**
   * Eliminar un permiso
   */
  async delete(id: string): Promise<void> {
    await prisma.permission.delete({
      where: { id },
    });
  }

  /**
   * Verificar si existe un permiso
   */
  async exists(appTypeId: string, code: string): Promise<boolean> {
    const count = await prisma.permission.count({
      where: { appTypeId, code },
    });
    return count > 0;
  }

  /**
   * Obtener módulos únicos para un tipo de app
   */
  async getModules(appTypeId: string): Promise<string[]> {
    const modules = await prisma.permission.findMany({
      where: { appTypeId },
      select: { module: true },
      distinct: ["module"],
      orderBy: { module: "asc" },
    });

    return modules.map((m) => m.module);
  }

  // ============================================
  // ROLE PERMISSIONS
  // ============================================

  /**
   * Asignar permisos a un rol
   */
  async assignPermissionsToRole(data: AssignPermissionsDTO): Promise<void> {
    const { roleId, permissionIds } = data;

    // Eliminar permisos existentes
    await prisma.rolePermission.deleteMany({
      where: { roleId },
    });

    // Crear nuevos permisos
    if (permissionIds.length > 0) {
      await prisma.rolePermission.createMany({
        data: permissionIds.map((permissionId) => ({
          roleId,
          permissionId,
        })),
      });
    }
  }

  /**
   * Obtener permisos de un rol
   */
  async getRolePermissions(roleId: string): Promise<RolePermissionDTO[]> {
    const permissions = await prisma.rolePermission.findMany({
      where: { roleId },
      include: {
        permission: true,
      },
    });

    return permissions as unknown as RolePermissionDTO[];
  }

  /**
   * Obtener IDs de permisos de un rol
   */
  async getRolePermissionIds(roleId: string): Promise<string[]> {
    const permissions = await prisma.rolePermission.findMany({
      where: { roleId },
      select: { permissionId: true },
    });

    return permissions.map((p) => p.permissionId);
  }

  /**
   * Verificar si un rol tiene un permiso específico
   */
  async roleHasPermission(roleId: string, permissionCode: string): Promise<boolean> {
    const count = await prisma.rolePermission.count({
      where: {
        roleId,
        permission: { code: permissionCode },
      },
    });
    return count > 0;
  }

  /**
   * Obtener códigos de permisos de un rol
   */
  async getRolePermissionCodes(roleId: string): Promise<string[]> {
    const permissions = await prisma.rolePermission.findMany({
      where: { roleId },
      include: {
        permission: {
          select: { code: true },
        },
      },
    });

    return permissions.map((p) => p.permission.code);
  }
}

export const permissionRepository = new PermissionRepository();
