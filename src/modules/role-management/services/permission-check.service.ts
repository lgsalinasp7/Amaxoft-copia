/**
 * Servicio de Validación de Permisos
 *
 * Verifica si un usuario tiene permisos específicos en un tenant.
 */

import { prisma } from "@/lib/prisma";
import { logger } from "@/infrastructure/logging";
import { permissionRepository } from "../repository";

// Cache simple para permisos de usuario
const permissionCache = new Map<string, { permissions: string[]; expiresAt: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

export class PermissionCheckService {
  /**
   * Verifica si un usuario tiene un permiso específico en un tenant
   */
  async hasPermission(userId: string, tenantId: string, permissionCode: string): Promise<boolean> {
    const permissions = await this.getUserPermissions(userId, tenantId);
    return permissions.includes(permissionCode);
  }

  /**
   * Verifica si un usuario tiene alguno de los permisos especificados
   */
  async hasAnyPermission(
    userId: string,
    tenantId: string,
    permissionCodes: string[]
  ): Promise<boolean> {
    const permissions = await this.getUserPermissions(userId, tenantId);
    return permissionCodes.some((code) => permissions.includes(code));
  }

  /**
   * Verifica si un usuario tiene todos los permisos especificados
   */
  async hasAllPermissions(
    userId: string,
    tenantId: string,
    permissionCodes: string[]
  ): Promise<boolean> {
    const permissions = await this.getUserPermissions(userId, tenantId);
    return permissionCodes.every((code) => permissions.includes(code));
  }

  /**
   * Obtiene todos los permisos de un usuario en un tenant
   */
  async getUserPermissions(userId: string, tenantId: string): Promise<string[]> {
    const cacheKey = `${userId}:${tenantId}`;

    // Verificar cache
    const cached = permissionCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.permissions;
    }

    // Obtener acceso del usuario al tenant
    const access = await prisma.tenantUserAccess.findUnique({
      where: {
        userId_tenantId: { userId, tenantId },
      },
      include: {
        appRole: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
        tenant: {
          select: {
            appTypeConfigId: true,
          },
        },
      },
    });

    if (!access || !access.isActive) {
      return [];
    }

    let permissions: string[] = [];

    // Si tiene appRoleId, usar los permisos del rol
    if (access.appRole) {
      // Verificar si es rol de sistema (PROPIETARIO) - tiene todos los permisos
      if (access.appRole.isSystem && access.appRole.name === "PROPIETARIO") {
        // Obtener todos los permisos del tipo de app
        if (access.tenant.appTypeConfigId) {
          const allPermissions = await permissionRepository.findAll({
            appTypeId: access.tenant.appTypeConfigId,
          });
          permissions = allPermissions.map((p) => p.code);
        }
      } else {
        permissions = access.appRole.permissions.map((rp) => rp.permission.code);
      }
    } else {
      // Fallback: usar rolTenant antiguo (compatibilidad)
      // Los roles antiguos no tienen permisos granulares, dar permisos básicos
      const basicPermissions = this.getBasicPermissionsForLegacyRole(access.rolTenant);
      permissions = basicPermissions;
    }

    // Guardar en cache
    permissionCache.set(cacheKey, {
      permissions,
      expiresAt: Date.now() + CACHE_TTL,
    });

    return permissions;
  }

  /**
   * Invalidar cache para un usuario/tenant
   */
  invalidateCache(userId: string, tenantId: string): void {
    const cacheKey = `${userId}:${tenantId}`;
    permissionCache.delete(cacheKey);
    logger.debug({ userId, tenantId }, "Permission cache invalidated");
  }

  /**
   * Invalidar todo el cache de un usuario
   */
  invalidateUserCache(userId: string): void {
    for (const key of permissionCache.keys()) {
      if (key.startsWith(`${userId}:`)) {
        permissionCache.delete(key);
      }
    }
    logger.debug({ userId }, "All permission caches for user invalidated");
  }

  /**
   * Limpiar cache expirado
   */
  cleanExpiredCache(): void {
    const now = Date.now();
    for (const [key, value] of permissionCache.entries()) {
      if (value.expiresAt < now) {
        permissionCache.delete(key);
      }
    }
  }

  /**
   * Middleware helper para API routes
   * Lanza error si el usuario no tiene el permiso
   */
  async requirePermission(userId: string, tenantId: string, permissionCode: string): Promise<void> {
    const hasPermission = await this.hasPermission(userId, tenantId, permissionCode);
    if (!hasPermission) {
      throw new Error(`No tienes permiso para realizar esta acción: ${permissionCode}`);
    }
  }

  /**
   * Permisos básicos para roles legacy (compatibilidad hacia atrás)
   */
  private getBasicPermissionsForLegacyRole(rolTenant: string): string[] {
    switch (rolTenant.toUpperCase()) {
      case "PROPIETARIO":
      case "CEO1":
      case "ADM2":
      case "ADM1":
      case "ADMIN":
        // Admins tienen todos los permisos básicos
        return [
          "ordenes.ver",
          "ordenes.crear",
          "ordenes.editar",
          "ordenes.eliminar",
          "ordenes.cerrar",
          "actividades.ver",
          "actividades.crear",
          "actividades.editar",
          "actividades.asignar",
          "proyectos.ver",
          "proyectos.crear",
          "proyectos.editar",
          "proyectos.eliminar",
          "reportes.ver",
          "reportes.exportar",
          "usuarios.ver",
          "usuarios.invitar",
          "usuarios.editar",
          "usuarios.revocar",
          "configuracion.ver",
          "configuracion.editar",
          // adm-reservas
          "reservas.ver",
          "reservas.crear",
          "reservas.editar",
          "reservas.cancelar",
          "reservas.confirmar",
          "calendario.ver",
          "calendario.editar",
          "clientes.ver",
          "clientes.crear",
          "clientes.editar",
          "calculadora.ver",
          "calculadora.usar",
        ];
      case "SUPERVISOR":
      case "GERENTE":
        return [
          "ordenes.ver",
          "ordenes.crear",
          "ordenes.editar",
          "ordenes.cerrar",
          "actividades.ver",
          "actividades.crear",
          "actividades.editar",
          "actividades.asignar",
          "proyectos.ver",
          "proyectos.editar",
          "reportes.ver",
          "usuarios.ver",
          // adm-reservas
          "reservas.ver",
          "reservas.crear",
          "reservas.editar",
          "reservas.cancelar",
          "reservas.confirmar",
          "calendario.ver",
          "calendario.editar",
          "clientes.ver",
          "clientes.crear",
          "clientes.editar",
          "calculadora.ver",
          "calculadora.usar",
        ];
      case "COLABORADOR":
        return [
          "ordenes.ver",
          "actividades.ver",
          "actividades.editar",
          "proyectos.ver",
          // adm-reservas
          "reservas.ver",
          "reservas.crear",
          "reservas.editar",
          "calendario.ver",
          "clientes.ver",
        ];
      case "VISUALIZADOR":
      default:
        return [
          "ordenes.ver",
          "actividades.ver",
          "proyectos.ver",
          "reportes.ver",
          // adm-reservas
          "reservas.ver",
          "calendario.ver",
          "clientes.ver",
        ];
    }
  }
}

export const permissionCheckService = new PermissionCheckService();

// Limpiar cache expirado cada 5 minutos
setInterval(() => {
  permissionCheckService.cleanExpiredCache();
}, CACHE_TTL);
