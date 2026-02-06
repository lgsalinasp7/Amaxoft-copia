/**
 * Sistema de Feature Flags
 *
 * Permite habilitar/deshabilitar características de forma dinámica sin deploy.
 * Soporta:
 * - Flags globales (habilitado/deshabilitado)
 * - Flags por tenant (whitelist de tenants)
 * - Flags por rol (whitelist de roles)
 * - Rollouts graduales (percentage de usuarios)
 *
 * En el futuro puede migrarse a Redis para distribución entre instancias.
 *
 * @example
 * ```typescript
 * // Verificar si feature está habilitada
 * const enabled = await isFeatureEnabled('NEW_DASHBOARD', {
 *   userId: user.id,
 *   tenantId: tenant.id,
 *   role: user.role,
 * });
 *
 * if (enabled) {
 *   return <NewDashboard />;
 * }
 * ```
 */

import { UserRole } from "@prisma/client";

/**
 * Configuración de un Feature Flag
 */
export interface FeatureFlag {
  /**
   * Nombre del flag
   */
  name: string;
  /**
   * Si está habilitado globalmente
   */
  enabled: boolean;
  /**
   * Lista de tenant IDs que tienen acceso (opcional)
   */
  enabledForTenants?: string[];
  /**
   * Lista de roles que tienen acceso (opcional)
   */
  enabledForRoles?: UserRole[];
  /**
   * Porcentaje de usuarios que tienen acceso (0-100)
   * Útil para rollouts graduales
   */
  percentage?: number;
}

/**
 * Contexto para verificar feature flags
 */
export interface FeatureFlagContext {
  /**
   * ID del usuario (requerido para percentage rollouts)
   */
  userId?: string;
  /**
   * ID del tenant (requerido para tenant whitelist)
   */
  tenantId?: string;
  /**
   * Rol del usuario (requerido para role whitelist)
   */
  role?: UserRole;
}

/**
 * Flags por defecto
 * Pueden ser sobrescritos por variables de entorno o base de datos
 */
const DEFAULT_FLAGS: Record<string, FeatureFlag> = {
  NEW_DASHBOARD: {
    name: "NEW_DASHBOARD",
    enabled: process.env.FEATURE_NEW_DASHBOARD === "true",
    enabledForRoles: ["CEO1", "CEO2", "CEO3", "CEOM"],
  },
  ADVANCED_REPORTS: {
    name: "ADVANCED_REPORTS",
    enabled: process.env.FEATURE_ADVANCED_REPORTS !== "false",
    enabledForTenants: process.env.FEATURE_ADVANCED_REPORTS_TENANTS?.split(","),
  },
  AI_SUGGESTIONS: {
    name: "AI_SUGGESTIONS",
    enabled: process.env.FEATURE_AI_SUGGESTIONS === "true",
    percentage: process.env.FEATURE_AI_SUGGESTIONS_PERCENTAGE
      ? parseInt(process.env.FEATURE_AI_SUGGESTIONS_PERCENTAGE, 10)
      : 10,
  },
  MULTI_TENANT: {
    name: "MULTI_TENANT",
    enabled: process.env.FEATURE_MULTI_TENANT !== "false",
  },
} as const;

/**
 * Cache en memoria de flags (TTL: 1 minuto)
 * En producción, usar Redis para distribución entre instancias
 */
let flagsCache: Record<string, FeatureFlag> | null = null;
let cacheExpiry: number = 0;
const CACHE_TTL_MS = 60 * 1000; // 1 minuto
const CACHE_KEY = "feature_flags";

/**
 * Obtiene todos los feature flags
 * Usa Redis si está disponible, fallback a cache en memoria
 */
export async function getFeatureFlags(): Promise<Record<string, FeatureFlag>> {
  // Intentar obtener de Redis primero
  try {
    const { cache, isRedisAvailable } = await import("@/lib/redis");
    if (await isRedisAvailable()) {
      const cached = await cache.get<Record<string, FeatureFlag>>(CACHE_KEY);
      if (cached) {
        return cached;
      }
    }
  } catch (error) {
    // Si Redis no está disponible, continuar con cache en memoria
    console.debug("Redis no disponible para feature flags, usando cache en memoria");
  }

  // Fallback a cache en memoria
  const now = Date.now();
  if (flagsCache && now < cacheExpiry) {
    return flagsCache;
  }

  // Cargar flags (en el futuro desde BD o Redis)
  // Por ahora usar defaults + variables de entorno
  const flags = { ...DEFAULT_FLAGS };

  // TODO: Cargar desde base de datos si existe tabla FeatureFlag
  // const dbFlags = await prisma.featureFlag.findMany();
  // dbFlags.forEach(flag => {
  //   flags[flag.name] = {
  //     name: flag.name,
  //     enabled: flag.enabled,
  //     enabledForTenants: flag.enabledForTenants,
  //     enabledForRoles: flag.enabledForRoles as UserRole[],
  //     percentage: flag.percentage,
  //   };
  // });

  // Guardar en Redis si está disponible
  try {
    const { cache, isRedisAvailable } = await import("@/lib/redis");
    if (await isRedisAvailable()) {
      await cache.set(CACHE_KEY, flags, Math.ceil(CACHE_TTL_MS / 1000));
    }
  } catch (error) {
    // Ignorar errores de Redis
  }

  // Actualizar cache en memoria también
  flagsCache = flags;
  cacheExpiry = now + CACHE_TTL_MS;

  return flags;
}

/**
 * Verifica si un feature flag está habilitado para el contexto dado
 *
 * @param flagName - Nombre del flag
 * @param context - Contexto del usuario/tenant
 * @returns true si el flag está habilitado para este contexto
 */
export async function isFeatureEnabled(
  flagName: string,
  context: FeatureFlagContext = {}
): Promise<boolean> {
  const flags = await getFeatureFlags();
  const flag = flags[flagName];

  // Si el flag no existe, retornar false
  if (!flag) {
    return false;
  }

  // Si está deshabilitado globalmente, retornar false
  if (!flag.enabled) {
    return false;
  }

  // Verificar whitelist de tenants
  if (flag.enabledForTenants && flag.enabledForTenants.length > 0) {
    if (!context.tenantId || !flag.enabledForTenants.includes(context.tenantId)) {
      return false;
    }
  }

  // Verificar whitelist de roles
  if (flag.enabledForRoles && flag.enabledForRoles.length > 0) {
    if (!context.role || !flag.enabledForRoles.includes(context.role)) {
      return false;
    }
  }

  // Verificar percentage rollout
  if (flag.percentage !== undefined && flag.percentage < 100) {
    if (!context.userId) {
      return false; // Sin userId no podemos calcular percentage
    }

    const hash = simpleHash(context.userId + flagName);
    const userPercentile = hash % 100;
    if (userPercentile >= flag.percentage) {
      return false;
    }
  }

  return true;
}

/**
 * Hash simple para percentage rollouts
 * Garantiza que el mismo usuario siempre tenga el mismo resultado
 */
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convertir a 32bit integer
  }
  return Math.abs(hash);
}

/**
 * Invalida el cache de feature flags
 * Útil después de actualizar flags en BD
 */
export async function invalidateFeatureFlagsCache(): Promise<void> {
  // Invalidar cache en memoria
  flagsCache = null;
  cacheExpiry = 0;

  // Invalidar cache en Redis si está disponible
  try {
    const { cache, isRedisAvailable } = await import("@/lib/redis");
    if (await isRedisAvailable()) {
      await cache.delete(CACHE_KEY);
    }
  } catch (error) {
    // Ignorar errores de Redis
  }
}

/**
 * Verifica múltiples flags a la vez
 * Útil para verificar varias features en una sola llamada
 */
export async function areFeaturesEnabled(
  flagNames: string[],
  context: FeatureFlagContext = {}
): Promise<Record<string, boolean>> {
  const flags = await getFeatureFlags();
  const results: Record<string, boolean> = {};

  for (const flagName of flagNames) {
    results[flagName] = await isFeatureEnabled(flagName, context);
  }

  return results;
}
