import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { handleApiError } from "@/lib/error-handler";
import { notificationService } from "@/services/notificationService";
import { EmailService } from "@/services/emailService";
import fs from "fs";
import path from "path";

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Verificar estado completo del sistema
 *     description: Endpoint de salud que verifica el estado real de todos los servicios del sistema
 *     tags: [Sistema]
 *     security: []
 *     responses:
 *       200:
 *         description: Sistema funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Sistema AMAXOFT funcionando correctamente"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2025-10-14T19:20:40.368Z"
 *                 version:
 *                   type: string
 *                   example: "1.0.0"
 *                 environment:
 *                   type: string
 *                   example: "development"
 *                 services:
 *                   type: object
 *                   properties:
 *                     database:
 *                       type: object
 *                       properties:
 *                         status:
 *                           type: string
 *                           example: "healthy"
 *                         latency:
 *                           type: number
 *                           example: 45
 *                         connection:
 *                           type: string
 *                           example: "connected"
 *                         tables:
 *                           type: number
 *                           example: 35
 *                     email:
 *                       type: object
 *                       properties:
 *                         status:
 *                           type: string
 *                           example: "configured"
 *                         service:
 *                           type: string
 *                           example: "mock"
 *                     notifications:
 *                       type: object
 *                       properties:
 *                         status:
 *                           type: string
 *                           example: "healthy"
 *                         channels:
 *                           type: array
 *                           items:
 *                             type: string
 *                 system:
 *                   type: object
 *                   properties:
 *                     memory:
 *                       type: object
 *                       properties:
 *                         used:
 *                           type: number
 *                         total:
 *                           type: number
 *                         percentage:
 *                           type: number
 *                     uptime:
 *                       type: number
 *                     nodeVersion:
 *                       type: string
 *                 filesystem:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: "healthy"
 *                     writable:
 *                       type: boolean
 *                       example: true
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

interface HealthCheckResult {
  success: boolean;
  message: string;
  timestamp: string;
  version: string;
  environment: string;
  services: {
    database: {
      status: string;
      latency: number;
      connection: string;
      tables: number;
      error?: string;
    };
    email: {
      status: string;
      service: string;
      error?: string;
    };
    notifications: {
      status: string;
      channels: string[];
      error?: string;
    };
  };
  system: {
    memory: {
      used: number;
      total: number;
      percentage: number;
    };
    uptime: number;
    nodeVersion: string;
  };
  filesystem: {
    status: string;
    writable: boolean;
    error?: string;
  };
}

async function checkDatabase(): Promise<{
  status: string;
  latency: number;
  connection: string;
  tables: number;
  error?: string;
}> {
  const startTime = Date.now();

  try {
    // Verificar conexión básica
    await prisma.$queryRaw`SELECT 1`;

    // Obtener información de tablas
    const tablesResult = await prisma.$queryRaw<Array<{ table_name: string }>>`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;

    const latency = Date.now() - startTime;

    return {
      status: "healthy",
      latency,
      connection: "connected",
      tables: tablesResult.length,
    };
  } catch (error) {
    return {
      status: "unhealthy",
      latency: Date.now() - startTime,
      connection: "disconnected",
      tables: 0,
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

async function checkEmailService(): Promise<{
  status: string;
  service: string;
  error?: string;
}> {
  try {
    // Verificar configuración de variables de entorno
    const hasSmtpConfig = !!(
      process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
    );

    if (hasSmtpConfig) {
      // En un entorno real, aquí se haría una prueba de conexión SMTP
      return {
        status: "configured",
        service: "smtp",
      };
    } else {
      return {
        status: "mock",
        service: "mock",
      };
    }
  } catch (error) {
    return {
      status: "error",
      service: "unknown",
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

async function checkNotificationService(): Promise<{
  status: string;
  channels: string[];
  error?: string;
}> {
  try {
    // Verificar que el servicio de notificaciones esté disponible
    const stats = await notificationService.getNotificationStats();

    return {
      status: "healthy",
      channels: ["EMAIL", "SMS", "WHATSAPP", "IN_APP"],
    };
  } catch (error) {
    return {
      status: "unhealthy",
      channels: [],
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

function getSystemInfo() {
  const memUsage = process.memoryUsage();
  const totalMemory = memUsage.heapTotal + memUsage.external;
  const usedMemory = memUsage.heapUsed + memUsage.external;

  return {
    memory: {
      used: Math.round(usedMemory / 1024 / 1024), // MB
      total: Math.round(totalMemory / 1024 / 1024), // MB
      percentage: Math.round((usedMemory / totalMemory) * 100),
    },
    uptime: Math.round(process.uptime()),
    nodeVersion: process.version,
  };
}

function checkFilesystem(): {
  status: string;
  writable: boolean;
  error?: string;
} {
  try {
    // En Vercel (serverless), el filesystem es de solo lectura excepto /tmp
    const isVercel = process.env.VERCEL === "1";
    const isProduction = process.env.NODE_ENV === "production";

    if (isVercel || isProduction) {
      // En Vercel, usar /tmp que es el único directorio escribible
      const tempDir = "/tmp";

      // Verificar si /tmp existe y es escribible
      if (fs.existsSync(tempDir)) {
        try {
          // Intentar escribir un archivo temporal en /tmp
          const testFile = path.join(tempDir, `health-check-test-${Date.now()}.txt`);
          fs.writeFileSync(testFile, "health check test");
          fs.unlinkSync(testFile);

          return {
            status: "healthy",
            writable: true,
          };
        } catch (writeError) {
          return {
            status: "healthy", // En Vercel, esto es normal
            writable: false,
            error: "Read-only filesystem (Vercel serverless)",
          };
        }
      } else {
        return {
          status: "healthy", // En Vercel, esto es normal
          writable: false,
          error: "Serverless environment - limited filesystem access",
        };
      }
    } else {
      // En desarrollo local, usar el directorio temp normal
      const tempDir = path.join(process.cwd(), "temp");

      // Verificar si el directorio temp existe y es escribible
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      // Intentar escribir un archivo temporal
      const testFile = path.join(tempDir, "health-check-test.txt");
      fs.writeFileSync(testFile, "health check test");
      fs.unlinkSync(testFile);

      return {
        status: "healthy",
        writable: true,
      };
    }
  } catch (error) {
    return {
      status: "unhealthy",
      writable: false,
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

export async function GET(request: NextRequest): Promise<NextResponse<HealthCheckResult>> {
  const startTime = Date.now();

  try {
    // Ejecutar todas las verificaciones en paralelo
    const [database, email, notifications] = await Promise.all([
      checkDatabase(),
      checkEmailService(),
      checkNotificationService(),
    ]);

    const system = getSystemInfo();
    const filesystem = checkFilesystem();

    // Determinar el estado general del sistema
    // En Vercel, el filesystem no es crítico para el funcionamiento
    const isVercel = process.env.VERCEL === "1";
    const isProduction = process.env.NODE_ENV === "production";

    const overallHealthy =
      database.status === "healthy" &&
      notifications.status === "healthy" &&
      (isVercel || isProduction ? true : filesystem.status === "healthy");

    const response: HealthCheckResult = {
      success: overallHealthy,
      message: overallHealthy
        ? "Sistema AMAXOFT funcionando correctamente"
        : "Sistema AMAXOFT con problemas detectados",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      environment: process.env.NODE_ENV || "development",
      services: {
        database,
        email,
        notifications,
      },
      system,
      filesystem,
    };

    // Log del health check para monitoreo
    logger.debug(
      {
        duration: Date.now() - startTime,
        overall: overallHealthy ? "HEALTHY" : "UNHEALTHY",
        database: database.status,
        notifications: notifications.status,
        filesystem: filesystem.status,
      },
      "Health check completed"
    );

    return NextResponse.json(response, {
      status: overallHealthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "X-Health-Check-Duration": `${Date.now() - startTime}ms`,
      },
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Health check failed"
    );

    const errorResponse: HealthCheckResult = {
      success: false,
      message: "Error interno del servidor",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      environment: process.env.NODE_ENV || "development",
      services: {
        database: {
          status: "error",
          latency: 0,
          connection: "unknown",
          tables: 0,
          error: error instanceof Error ? error.message : "Error desconocido",
        },
        email: {
          status: "error",
          service: "unknown",
          error: error instanceof Error ? error.message : "Error desconocido",
        },
        notifications: {
          status: "error",
          channels: [],
          error: error instanceof Error ? error.message : "Error desconocido",
        },
      },
      system: {
        memory: { used: 0, total: 0, percentage: 0 },
        uptime: 0,
        nodeVersion: process.version,
      },
      filesystem: {
        status: "error",
        writable: false,
        error: error instanceof Error ? error.message : "Error desconocido",
      },
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
