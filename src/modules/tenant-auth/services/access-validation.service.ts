/**
 * Servicio de Validación de Acceso
 *
 * Valida y cachea los permisos de acceso de usuarios a tenants.
 * Implementa un cache LRU para optimizar validaciones frecuentes.
 */

import { logger } from "@/infrastructure/logging";
import { prismaMain } from "@/infrastructure/database/prisma-main";
import { tenantAccessRepository } from "../repository";
import type { AccessCheckResult, TenantAccessWithRelations } from "../types";

// Cache LRU simple para validaciones de acceso
interface CacheEntry {
  result: AccessCheckResult;
  timestamp: number;
}

const ACCESS_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos
const MAX_CACHE_SIZE = 10000;

export class AccessValidationService {
  /**
   * Valida si un usuario tiene acceso a un tenant
   * Usa cache para optimizar validaciones frecuentes
   */
  async validateAccess(
    userId: string,
    tenantId: string,
    options: { bypassCache?: boolean } = {}
  ): Promise<AccessCheckResult> {
    const cacheKey = `${userId}:${tenantId}`;

    // Verificar cache si no se solicita bypass
    if (!options.bypassCache) {
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        return cached;
      }
    }

    // Consultar base de datos
    const result = await this.performAccessCheck(userId, tenantId);

    // Guardar en cache solo si hay acceso válido
    if (result.hasAccess) {
      this.setInCache(cacheKey, result);
    }

    return result;
  }

  /**
   * Valida acceso por slug del tenant
   */
  async validateAccessBySlug(
    userId: string,
    tenantSlug: string
  ): Promise<AccessCheckResult> {
    const tenant = await prismaMain.tenant.findUnique({
      where: { slug: tenantSlug },
      select: { id: true },
    });

    if (!tenant) {
      return {
        hasAccess: false,
        reason: "Tenant no encontrado",
      };
    }

    return this.validateAccess(userId, tenant.id);
  }

  /**
   * Invalida el cache de acceso para un usuario y tenant
   */
  invalidateCache(userId: string, tenantId?: string): void {
    if (tenantId) {
      const cacheKey = `${userId}:${tenantId}`;
      ACCESS_CACHE.delete(cacheKey);
      logger.debug({ userId, tenantId }, "Access cache invalidated");
    } else {
      // Invalidar todas las entradas del usuario
      for (const key of ACCESS_CACHE.keys()) {
        if (key.startsWith(`${userId}:`)) {
          ACCESS_CACHE.delete(key);
        }
      }
      logger.debug({ userId }, "All user access cache invalidated");
    }
  }

  /**
   * Invalida el cache de todos los usuarios de un tenant
   */
  invalidateTenantCache(tenantId: string): void {
    for (const key of ACCESS_CACHE.keys()) {
      if (key.endsWith(`:${tenantId}`)) {
        ACCESS_CACHE.delete(key);
      }
    }
    logger.debug({ tenantId }, "Tenant access cache invalidated");
  }

  /**
   * Limpia entradas expiradas del cache
   */
  cleanExpiredCache(): number {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of ACCESS_CACHE.entries()) {
      if (now - entry.timestamp > CACHE_TTL) {
        ACCESS_CACHE.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.debug({ cleaned }, "Expired cache entries cleaned");
    }

    return cleaned;
  }

  /**
   * Obtiene el acceso completo de un usuario a un tenant
   */
  async getFullAccess(
    userId: string,
    tenantId: string
  ): Promise<TenantAccessWithRelations | null> {
    return tenantAccessRepository.findActiveAccess(userId, tenantId);
  }

  /**
   * Verifica si un usuario tiene un rol específico en el tenant
   */
  async hasRole(
    userId: string,
    tenantId: string,
    role: string
  ): Promise<boolean> {
    const access = await tenantAccessRepository.findActiveAccess(
      userId,
      tenantId
    );
    return access?.rolTenant === role;
  }

  /**
   * Verifica si un usuario tiene alguno de los roles especificados
   */
  async hasAnyRole(
    userId: string,
    tenantId: string,
    roles: string[]
  ): Promise<boolean> {
    const access = await tenantAccessRepository.findActiveAccess(
      userId,
      tenantId
    );
    return access ? roles.includes(access.rolTenant) : false;
  }

  /**
   * Obtiene estadísticas del cache
   */
  getCacheStats(): {
    size: number;
    maxSize: number;
    ttlMs: number;
  } {
    return {
      size: ACCESS_CACHE.size,
      maxSize: MAX_CACHE_SIZE,
      ttlMs: CACHE_TTL,
    };
  }

  // ============================================
  // MÉTODOS PRIVADOS
  // ============================================

  private async performAccessCheck(
    userId: string,
    tenantId: string
  ): Promise<AccessCheckResult> {
    // Verificar que el usuario existe y está activo
    const user = await prismaMain.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, role: true },
    });

    if (!user) {
      return {
        hasAccess: false,
        reason: "Usuario no encontrado",
      };
    }

    // Verificar estado del tenant
    const tenant = await prismaMain.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, status: true, slug: true, appType: true },
    });

    if (!tenant) {
      return {
        hasAccess: false,
        reason: "Tenant no encontrado",
      };
    }

    if (tenant.status === "SUSPENDED") {
      return {
        hasAccess: false,
        reason: "Tenant suspendido",
        tenantStatus: "SUSPENDED",
      };
    }

    if (tenant.status === "CANCELLED") {
      return {
        hasAccess: false,
        reason: "Tenant cancelado",
        tenantStatus: "CANCELLED",
      };
    }

    if (tenant.status !== "ACTIVE") {
      return {
        hasAccess: false,
        reason: `Tenant en estado: ${tenant.status}`,
        tenantStatus: tenant.status,
      };
    }

    // Verificar acceso específico
    const access = await tenantAccessRepository.findByUserAndTenant(
      userId,
      tenantId
    );

    if (!access) {
      return {
        hasAccess: false,
        reason: "Sin acceso al tenant",
      };
    }

    if (!access.isActive) {
      return {
        hasAccess: false,
        reason: "Acceso revocado",
      };
    }

    // Acceso válido
    return {
      hasAccess: true,
      access: {
        rolTenant: access.rolTenant,
        mustChangePassword: access.mustChangePassword,
        tenantSlug: tenant.slug,
        appType: tenant.appType,
      },
    };
  }

  private getFromCache(key: string): AccessCheckResult | null {
    const entry = ACCESS_CACHE.get(key);

    if (!entry) {
      return null;
    }

    // Verificar expiración
    if (Date.now() - entry.timestamp > CACHE_TTL) {
      ACCESS_CACHE.delete(key);
      return null;
    }

    return entry.result;
  }

  private setInCache(key: string, result: AccessCheckResult): void {
    // Limpiar cache si excede el tamaño máximo
    if (ACCESS_CACHE.size >= MAX_CACHE_SIZE) {
      this.evictOldestEntries();
    }

    ACCESS_CACHE.set(key, {
      result,
      timestamp: Date.now(),
    });
  }

  private evictOldestEntries(): void {
    // Eliminar el 10% más antiguo
    const entriesToRemove = Math.ceil(MAX_CACHE_SIZE * 0.1);
    const entries = Array.from(ACCESS_CACHE.entries())
      .sort((a, b) => a[1].timestamp - b[1].timestamp)
      .slice(0, entriesToRemove);

    for (const [key] of entries) {
      ACCESS_CACHE.delete(key);
    }

    logger.debug({ removed: entriesToRemove }, "Cache entries evicted");
  }
}

// Instancia singleton
export const accessValidationService = new AccessValidationService();

// Limpiar cache periódicamente (cada 5 minutos)
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    accessValidationService.cleanExpiredCache();
  }, 5 * 60 * 1000);
}
