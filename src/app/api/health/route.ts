/**
 * Health Check Endpoint
 *
 * Verifica el estado de salud de la aplicación y sus dependencias.
 * Útil para monitoreo y load balancers.
 *
 * @returns {Object} Estado de salud con checks individuales
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isRedisAvailable } from "@/lib/redis";

interface HealthCheck {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  checks: Record<string, { status: string; latency?: number; error?: string }>;
}

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check
 *     description: Verifica el estado de salud de la aplicación y sus dependencias (base de datos, Redis)
 *     tags: [Salud]
 *     security: []
 *     responses:
 *       200:
 *         description: Aplicación saludable
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [healthy, degraded, unhealthy]
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 checks:
 *                   type: object
 *       503:
 *         description: Aplicación no saludable
 */
export async function GET(): Promise<NextResponse<HealthCheck>> {
  const checks: HealthCheck["checks"] = {};
  let overallStatus: HealthCheck["status"] = "healthy";

  // Check database
  try {
    const start = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const latency = Date.now() - start;
    checks.database = {
      status: "healthy",
      latency,
    };
  } catch (error) {
    overallStatus = "unhealthy";
    checks.database = {
      status: "unhealthy",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }

  // Check Redis (opcional - solo si está configurado)
  try {
    const start = Date.now();
    const redisAvailable = await isRedisAvailable();

    if (redisAvailable) {
      const redisModule = await import("@/lib/redis");
      await redisModule.redis.ping();
      const latency = Date.now() - start;
      checks.redis = {
        status: "healthy",
        latency,
      };
    } else {
      checks.redis = {
        status: "not_configured",
      };
    }
  } catch (error) {
    // Redis no es crítico, solo degrada el estado
    if (overallStatus === "healthy") {
      overallStatus = "degraded";
    }
    checks.redis = {
      status: "unhealthy",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }

  const response: HealthCheck = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    checks,
  };

  // Retornar 200 para healthy/degraded, 503 para unhealthy
  const statusCode = overallStatus === "unhealthy" ? 503 : 200;

  return NextResponse.json(response, { status: statusCode });
}
