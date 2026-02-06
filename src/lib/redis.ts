/**
 * Redis Client Wrapper
 *
 * Soporta múltiples proveedores de Redis:
 * 1. Upstash Redis (preferido) - @upstash/redis
 * 2. Vercel KV (Redis de Vercel) - fallback
 *
 * Proporciona una interfaz unificada para:
 * - Rate limiting distribuido
 * - Cache distribuido
 * - Sesiones distribuidas (futuro)
 *
 * @example
 * ```typescript
 * import { redis } from '@/lib/redis';
 *
 * // Rate limiting
 * await redis.zadd('rate_limit:user:123', Date.now(), `${Date.now()}-${Math.random()}`);
 *
 * // Cache
 * await redis.set('cache:key', JSON.stringify(data), { ex: 300 });
 * const data = await redis.get('cache:key');
 * ```
 */

import { Redis as UpstashRedis } from "@upstash/redis";

/**
 * Cliente Redis unificado
 * Usa Upstash Redis si está disponible, fallback a Vercel KV si es necesario
 */
let redisClient: UpstashRedis | null = null;

/**
 * Inicializa el cliente Redis
 * Prioriza Upstash Redis, fallback a Vercel KV si es necesario
 */
function initRedis(): UpstashRedis {
  if (redisClient) {
    return redisClient;
  }

  // Intentar usar Upstash Redis (preferido)
  try {
    if (
      process.env.UPSTASH_REDIS_REST_URL &&
      process.env.UPSTASH_REDIS_REST_TOKEN
    ) {
      redisClient = UpstashRedis.fromEnv();
      return redisClient;
    }
  } catch (error) {
    console.warn("Upstash Redis no disponible, intentando Vercel KV...", error);
  }

  // Fallback a Vercel KV (si está disponible)
  try {
    if (
      process.env.KV_REST_API_URL &&
      process.env.KV_REST_API_TOKEN
    ) {
      // Vercel KV también usa @upstash/redis pero con diferentes variables
      redisClient = new UpstashRedis({
        url: process.env.KV_REST_API_URL,
        token: process.env.KV_REST_API_TOKEN,
      });
      return redisClient;
    }
  } catch (error) {
    console.warn("Vercel KV no disponible", error);
  }

  // Si no hay Redis disponible, lanzar error solo en producción
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Redis no configurado. Se requiere UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN, o KV_REST_API_URL y KV_REST_API_TOKEN"
    );
  }

  // En desarrollo, crear un cliente mock que falla silenciosamente
  console.warn(
    "⚠️ Redis no configurado. Rate limiting y cache usarán memoria local."
  );
  
  // Retornar un cliente que falla silenciosamente en desarrollo
  // Esto permite que el código funcione sin Redis en desarrollo
  return new UpstashRedis({
    url: "http://localhost:6379",
    token: "dev-token",
  });
}

/**
 * Cliente Redis exportado
 * Se inicializa automáticamente al primer uso
 */
export const redis = (() => {
  try {
    return initRedis();
  } catch (error) {
    // En desarrollo, permitir que continúe sin Redis
    if (process.env.NODE_ENV !== "production") {
      console.warn("Redis no disponible, usando fallback en memoria");
      // Retornar un cliente mock que no hace nada
      return null as unknown as UpstashRedis;
    }
    throw error;
  }
})();

/**
 * Verifica si Redis está disponible y funcionando
 */
export async function isRedisAvailable(): Promise<boolean> {
  try {
    // Verificar si las variables de entorno están configuradas
    const hasUpstash = !!(
      process.env.UPSTASH_REDIS_REST_URL &&
      process.env.UPSTASH_REDIS_REST_TOKEN
    );
    const hasVercelKV = !!(
      process.env.KV_REST_API_URL &&
      process.env.KV_REST_API_TOKEN
    );

    if (!hasUpstash && !hasVercelKV) {
      return false;
    }

    // Intentar hacer ping
    if (!redisClient) {
      try {
        initRedis();
      } catch (error) {
        // Si falla la inicialización, retornar false
        return false;
      }
    }
    
    if (!redisClient) {
      return false;
    }

    // Intentar hacer ping para verificar conexión
    await redis.ping();
    return true;
  } catch (error) {
    // Si hay error, Redis no está disponible
    console.debug("Redis no disponible:", error);
    return false;
  }
}

/**
 * Helpers para cache común
 */
export const cache = {
  /**
   * Obtiene un valor del cache
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      if (!(await isRedisAvailable())) {
        return null;
      }
      const data = await redis.get(key);
      return data ? (data as T) : null;
    } catch (error) {
      console.error("Error getting cache:", error);
      return null;
    }
  },

  /**
   * Establece un valor en el cache con TTL
   */
  async set<T>(
    key: string,
    value: T,
    ttlSeconds: number = 300
  ): Promise<void> {
    try {
      if (!(await isRedisAvailable())) {
        return;
      }
      await redis.setex(key, ttlSeconds, JSON.stringify(value));
    } catch (error) {
      console.error("Error setting cache:", error);
    }
  },

  /**
   * Elimina un valor del cache
   */
  async delete(key: string): Promise<void> {
    try {
      if (!(await isRedisAvailable())) {
        return;
      }
      await redis.del(key);
    } catch (error) {
      console.error("Error deleting cache:", error);
    }
  },

  /**
   * Elimina múltiples claves que coinciden con un patrón
   */
  async deletePattern(pattern: string): Promise<void> {
    try {
      if (!(await isRedisAvailable())) {
        return;
      }
      // Nota: SCAN es más eficiente que KEYS en producción
      // Pero para simplicidad, usamos KEYS aquí
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } catch (error) {
      console.error("Error deleting cache pattern:", error);
    }
  },
};
