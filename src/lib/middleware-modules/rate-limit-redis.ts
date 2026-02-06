/**
 * Rate Limiting con Redis (Distribuido)
 *
 * Implementa rate limiting distribuido usando Redis sorted sets.
 * Funciona correctamente en arquitectura serverless (múltiples instancias).
 *
 * Usa sliding window algorithm para mayor precisión.
 *
 * @example
 * ```typescript
 * import { checkRateLimitRedis } from '@/lib/middleware-modules/rate-limit-redis';
 *
 * const result = await checkRateLimitRedis(
 *   'user:123',
 *   5, // max requests
 *   15 * 60 * 1000 // 15 minutos
 * );
 *
 * if (!result.success) {
 *   return new NextResponse('Too many requests', { status: 429 });
 * }
 * ```
 */

import { NextResponse } from "next/server";
import { redis, isRedisAvailable } from "@/lib/redis";
import { ErrorCode } from "@/lib/errors";

export interface RateLimitConfig {
  windowMs: number; // Ventana de tiempo en milisegundos
  maxRequests: number; // Máximo número de requests
  message?: string;
  identifier?: string; // Identificador único (ej: userId, IP, etc.)
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: number;
  response?: NextResponse;
}

/**
 * Verifica rate limit usando Redis (sliding window)
 *
 * @param key - Clave única para el rate limit (ej: 'user:123', 'ip:192.168.1.1')
 * @param maxRequests - Máximo número de requests permitidos
 * @param windowMs - Ventana de tiempo en milisegundos
 * @returns Resultado del rate limit check
 */
export async function checkRateLimitRedis(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<RateLimitResult> {
  // Si Redis no está disponible, permitir la request (fallback)
  if (!(await isRedisAvailable())) {
    return {
      success: true,
      remaining: maxRequests,
      resetAt: Date.now() + windowMs,
    };
  }

  try {
    const now = Date.now();
    const windowStart = now - windowMs;
    const redisKey = `rate_limit:${key}`;

    // Usar sorted set para sliding window
    // 1. Eliminar entradas viejas (fuera de la ventana)
    // 2. Agregar request actual
    // 3. Contar requests en la ventana
    // 4. Establecer TTL

    const pipeline = redis.pipeline();

    // Eliminar entradas viejas (score < windowStart)
    pipeline.zremrangebyscore(redisKey, 0, windowStart);

    // Agregar request actual con timestamp como score
    pipeline.zadd(redisKey, {
      score: now,
      member: `${now}-${Math.random()}`,
    });

    // Contar requests en la ventana
    pipeline.zcard(redisKey);

    // Establecer TTL (expira después de la ventana)
    pipeline.pexpire(redisKey, windowMs);

    // Ejecutar pipeline
    const results = await pipeline.exec();
    const count = (results?.[2] as number) || 0;

    const remaining = Math.max(0, maxRequests - count);
    const resetAt = now + windowMs;

    if (count > maxRequests) {
      return {
        success: false,
        remaining: 0,
        resetAt,
        response: NextResponse.json(
          {
            success: false,
            error: "Too many requests",
            errorCode: ErrorCode.RATE_LIMIT_EXCEEDED,
            retryAfter: Math.ceil((resetAt - now) / 1000), // segundos
          },
          {
            status: 429,
            headers: {
              "Retry-After": Math.ceil((resetAt - now) / 1000).toString(),
              "X-RateLimit-Limit": maxRequests.toString(),
              "X-RateLimit-Remaining": "0",
              "X-RateLimit-Reset": resetAt.toString(),
            },
          }
        ),
      };
    }

    return {
      success: true,
      remaining,
      resetAt,
    };
  } catch (error) {
    // Si hay error con Redis, permitir la request (fail-open)
    console.error("Error checking rate limit with Redis:", error);
    return {
      success: true,
      remaining: maxRequests,
      resetAt: Date.now() + windowMs,
    };
  }
}

/**
 * Helper para obtener clave de rate limit desde request
 */
export function getRateLimitKey(
  identifier?: string,
  ip?: string,
  userId?: string
): string {
  if (identifier) {
    return identifier;
  }
  if (userId) {
    return `user:${userId}`;
  }
  if (ip) {
    return `ip:${ip}`;
  }
  return "anonymous";
}

/**
 * Rate limiting con bloqueo después de exceder límite
 * Bloquea por el doble del tiempo de ventana después de exceder
 */
export async function checkRateLimitWithBlock(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<RateLimitResult> {
  const blockKey = `rate_limit_block:${key}`;

  // Verificar si está bloqueado
  if (await isRedisAvailable()) {
    try {
      const blockUntil = await redis.get<number>(blockKey);
      if (blockUntil && blockUntil > Date.now()) {
        return {
          success: false,
          remaining: 0,
          resetAt: blockUntil,
          response: NextResponse.json(
            {
              success: false,
              error: "Too many requests. Please try again later.",
              errorCode: ErrorCode.RATE_LIMIT_EXCEEDED,
              retryAfter: Math.ceil((blockUntil - Date.now()) / 1000),
            },
            {
              status: 429,
              headers: {
                "Retry-After": Math.ceil((blockUntil - Date.now()) / 1000).toString(),
              },
            }
          ),
        };
      }
    } catch (error) {
      console.error("Error checking rate limit block:", error);
    }
  }

  // Verificar rate limit normal
  const result = await checkRateLimitRedis(key, maxRequests, windowMs);

  // Si excedió el límite, bloquear
  if (!result.success && (await isRedisAvailable())) {
    try {
      const blockDuration = windowMs * 2; // Bloquear por el doble del tiempo
      await redis.setex(blockKey, Math.ceil(blockDuration / 1000), Date.now() + blockDuration);
    } catch (error) {
      console.error("Error setting rate limit block:", error);
    }
  }

  return result;
}
