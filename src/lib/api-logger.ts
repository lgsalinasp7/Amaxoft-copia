/**
 * Logger especializado para APIs con contexto completo
 *
 * Proporciona funciones de logging estructurado que incluyen automáticamente:
 * - Request ID para correlación
 * - Información de usuario y tenant
 * - Métricas de tiempo y cantidad de registros
 * - Stack traces estructurados en errores
 * - Códigos de error específicos
 *
 * Siguiendo las mejores prácticas de ingeniería senior:
 * - Cada log contiene información suficiente para resolver incidentes
 * - Contexto completo permite reconstruir toda la historia
 * - Correlación entre servicios mediante Request ID
 *
 * @example
 * ```typescript
 * const context = logApiStart(request, "crear_reserva", { params: { slug } });
 * try {
 *   const result = await crearReserva(data);
 *   logApiSuccess(context, "crear_reserva", { duration: Date.now() - startTime, resultId: result.id });
 * } catch (error) {
 *   logApiError(context, "crear_reserva", { error });
 * }
 * ```
 */

import { NextRequest } from "next/server";
import { logger } from "@/infrastructure/logging";
import { extractApiContext, ApiContext } from "./api-context";
import { ErrorCode } from "./errors";
import { captureException, setUser, setContext } from "./monitoring/sentry";

export interface LogApiStartOptions {
  /**
   * Parámetros de ruta (para extraer tenant slug)
   */
  params?: Record<string, string>;
  /**
   * Query parameters
   */
  query?: Record<string, string>;
  /**
   * Body de la request (será sanitizado automáticamente)
   * Solo incluir para operaciones no sensibles
   */
  body?: unknown;
}

export interface LogApiSuccessOptions {
  /**
   * Duración de la operación en milisegundos
   */
  duration?: number;
  /**
   * Cantidad de registros procesados/retornados
   */
  recordCount?: number;
  /**
   * ID del recurso creado/modificado (si aplica)
   */
  resultId?: string;
  /**
   * Metadatos adicionales relevantes
   */
  metadata?: Record<string, unknown>;
}

export interface LogApiErrorOptions {
  /**
   * Error capturado
   */
  error: unknown;
  /**
   * Código de error específico (si se conoce)
   */
  errorCode?: ErrorCode;
  /**
   * Contexto adicional del error
   */
  context?: Record<string, unknown>;
  /**
   * ID del usuario que causó el error (si es diferente del contexto)
   */
  userId?: string;
}

/**
 * Log de inicio de operación API
 *
 * Registra el inicio de una operación con contexto completo.
 * Retorna el contexto para usar en logs posteriores.
 *
 * @param request - Request de Next.js
 * @param operation - Nombre de la operación (ej: "crear_reserva", "listar_clientes")
 * @param options - Opciones adicionales
 * @returns Contexto extraído de la request
 */
export function logApiStart(
  request: NextRequest,
  operation: string,
  options: LogApiStartOptions = {}
): ApiContext {
  const context = extractApiContext(request, options.params);
  const startTime = Date.now();

  logger.info(
    {
      ...context,
      operation,
      query: options.query,
      body: sanitizeBody(options.body),
      startTime,
      timestamp: new Date().toISOString(),
    },
    `[${operation}] Iniciando operación - ${context.method} ${context.endpoint}`
  );

  return context;
}

/**
 * Log de éxito de operación API
 *
 * Registra el éxito de una operación con métricas útiles.
 *
 * @param context - Contexto de la request (retornado por logApiStart)
 * @param operation - Nombre de la operación
 * @param options - Opciones con métricas
 */
export function logApiSuccess(
  context: ApiContext,
  operation: string,
  options: LogApiSuccessOptions = {}
): void {
  const duration = options.duration || 0;
  const parts: string[] = [];

  if (options.recordCount !== undefined) {
    parts.push(`${options.recordCount} registros`);
  }
  if (duration > 0) {
    parts.push(`${duration}ms`);
  }
  if (options.resultId) {
    parts.push(`ID: ${options.resultId}`);
  }

  const suffix = parts.length > 0 ? ` - ${parts.join(", ")}` : "";

  logger.info(
    {
      ...context,
      operation,
      duration,
      recordCount: options.recordCount,
      resultId: options.resultId,
      metadata: options.metadata,
      status: "success",
      timestamp: new Date().toISOString(),
    },
    `[${operation}] Operación completada exitosamente${suffix}`
  );
}

/**
 * Log de error de operación API
 *
 * Registra un error con contexto completo, stack trace y código de error.
 * Esta es la función más importante para resolver incidentes en producción.
 *
 * @param context - Contexto de la request
 * @param operation - Nombre de la operación
 * @param options - Opciones con información del error
 */
export function logApiError(
  context: ApiContext,
  operation: string,
  options: LogApiErrorOptions
): void {
  const error = options.error;
  const errorDetails = extractErrorDetails(error);

  // Determinar código de error
  const errorCode =
    options.errorCode ||
    errorDetails.code ||
    (errorDetails.name === "ZodError" ? ErrorCode.VALIDATION_ERROR : ErrorCode.INTERNAL_ERROR);

  logger.error(
    {
      ...context,
      operation,
      errorCode,
      errorMessage: errorDetails.message,
      errorStack: errorDetails.stack,
      errorName: errorDetails.name,
      errorType: errorDetails.type,
      context: options.context,
      userId: options.userId || context.userId,
      status: "error",
      timestamp: new Date().toISOString(),
    },
    `[${operation}] Error en operación: ${errorDetails.message} [${errorCode}]`
  );

  // Capturar en Sentry con contexto completo
  // Solo capturar errores críticos del servidor (500+) para optimizar el uso del plan gratuito
  // NO capturar: errores de validación (400), autenticación (401), autorización (403), 
  // no encontrado (404), conflictos (409), rate limiting (429)
  const shouldCaptureInSentry =
    errorCode === ErrorCode.INTERNAL_ERROR ||
    errorCode === ErrorCode.DATABASE_ERROR ||
    errorCode === ErrorCode.EXTERNAL_SERVICE_ERROR ||
    errorCode === ErrorCode.EMAIL_SERVICE_ERROR ||
    errorCode === ErrorCode.PAYMENT_SERVICE_ERROR;

  if (shouldCaptureInSentry) {
    // Establecer contexto de usuario si está disponible
    if (context.userId) {
      setUser({
        id: context.userId,
        email: context.userEmail || undefined,
      });
    }

    // Establecer contexto de la API
    setContext("api_context", {
      requestId: context.requestId,
      operation,
      endpoint: context.endpoint,
      method: context.method,
      tenantId: context.tenantId,
      tenantSlug: context.tenantSlug,
      ip: context.ip,
      userAgent: context.userAgent,
    });

    // Establecer contexto del error
    setContext("error_details", {
      errorCode,
      errorName: errorDetails.name,
      errorType: errorDetails.type,
      ...options.context,
    });

    // Capturar excepción con contexto adicional
    const errorToCapture =
      options.error instanceof Error
        ? options.error
        : new Error(String(options.error));

    captureException(errorToCapture, {
      operation,
      errorCode,
      ...options.context,
    });
  }
}

/**
 * Log de operación intermedia (debug/info)
 *
 * Útil para registrar pasos intermedios en operaciones complejas.
 *
 * @param context - Contexto de la request
 * @param operation - Nombre de la operación
 * @param message - Mensaje descriptivo
 * @param data - Datos adicionales relevantes
 */
export function logApiOperation(
  context: ApiContext,
  operation: string,
  message: string,
  data?: Record<string, any>
): void {
  logger.info(
    {
      ...context,
      operation,
      ...data,
      timestamp: new Date().toISOString(),
    },
    `[${operation}] ${message}`
  );
}

// ============================================
// Helpers Privados
// ============================================

/**
 * Sanitiza el body removiendo campos sensibles
 */
function sanitizeBody(body: unknown): Record<string, unknown> | undefined {
  if (!body || typeof body !== "object" || body === null) return undefined;

  // Remover campos sensibles
  const sensitiveFields = [
    "password",
    "token",
    "secret",
    "creditCard",
    "cvv",
    "cvc",
    "pin",
    "apiKey",
    "accessToken",
    "refreshToken",
  ];

  const sanitized = { ...(body as Record<string, unknown>) };

  for (const field of sensitiveFields) {
    if (sanitized[field]) {
      sanitized[field] = "[REDACTED]";
    }
  }

  // Si es un objeto anidado, sanitizar recursivamente
  for (const key in sanitized) {
    if (
      typeof sanitized[key] === "object" &&
      sanitized[key] !== null &&
      !Array.isArray(sanitized[key])
    ) {
      sanitized[key] = sanitizeBody(sanitized[key]);
    }
  }

  return sanitized;
}

/**
 * Extrae detalles estructurados de un error
 */
function extractErrorDetails(error: unknown): {
  message: string;
  name: string;
  stack?: string;
  code?: string;
  type?: string;
} {
  if (error instanceof Error) {
    return {
      message: error.message,
      name: error.name,
      stack: error.stack,
      code: "code" in error && typeof error.code === "string" ? error.code : undefined,
      type: error.constructor.name,
    };
  }

  if (typeof error === "string") {
    return {
      message: error,
      name: "StringError",
      type: "string",
    };
  }

  return {
    message: String(error),
    name: "UnknownError",
    type: typeof error,
  };
}
