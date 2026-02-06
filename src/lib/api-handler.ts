/**
 * API Handler Wrapper
 *
 * Wrapper unificado para manejar rutas API con:
 * - Rate limiting
 * - Autenticación y autorización
 * - Validación de query params y body
 * - CSRF protection (para métodos que modifican estado)
 * - Logging estructurado
 * - Manejo de errores consistente
 *
 * Esto elimina código repetitivo en las rutas API y asegura consistencia.
 */

import { NextRequest, NextResponse } from "next/server";
import { z, ZodSchema } from "zod";
import { withRateLimit, RateLimitConfig } from "./middleware-modules/rate-limit";
import { withAuth, AuthContext } from "./middleware-modules/auth";
import { withCsrf } from "./middleware-modules/csrf";
import { handleApiError } from "./error-handler";
import { logApiStart, logApiSuccess, logApiError } from "./api-logger";
import { logger, LoggerInterface } from "@/infrastructure/logging";
import type { ApiContext } from "./api-context";
import { UserRole } from "@prisma/client";

// Re-export RateLimitConfig para uso externo
export type { RateLimitConfig };

/**
 * Configuración para el API Handler
 */
export interface ApiHandlerConfig<TQuery = unknown, TBody = unknown> {
  /**
   * Nombre de la acción para logging
   */
  action: string;

  /**
   * Configuración de autenticación
   */
  auth?: {
    /**
     * Si la autenticación es requerida
     */
    required: boolean;
    /**
     * Roles permitidos (si no se especifica, cualquier rol autenticado)
     */
    roles?: UserRole[];
    /**
     * Permitir acceso a recursos propios (basado en ID en la URL)
     */
    allowSelfAccess?: boolean;
  };

  /**
   * Configuración de rate limiting
   */
  rateLimit?: RateLimitConfig;

  /**
   * Schema de validación para query parameters
   */
  querySchema?: ZodSchema<TQuery>;

  /**
   * Schema de validación para request body
   */
  bodySchema?: ZodSchema<TBody>;

  /**
   * Si se requiere validación CSRF (por defecto: true para POST/PUT/DELETE/PATCH)
   */
  csrf?: boolean;
}

/**
 * Contexto disponible en el handler
 */
export interface HandlerContext<TQuery = unknown, TBody = unknown> {
  /**
   * Request original
   */
  request: NextRequest;

  /**
   * Usuario autenticado (si aplica)
   */
  user?: AuthContext["user"];

  /**
   * Contexto completo de autenticación (incluye permissions)
   * Útil para logDataChange y otras operaciones que requieren AuthContext completo
   */
  authContext?: AuthContext;

  /**
   * Query parameters validados
   */
  query: TQuery;

  /**
   * Request body validado
   */
  body: TBody;

  /**
   * Logger con contexto de la request
   */
  logger: LoggerInterface;
}

/**
 * Tipo para la función handler
 */
type HandlerFn<TQuery, TBody, TResponse> = (
  ctx: HandlerContext<TQuery, TBody>
) => Promise<TResponse> | TResponse;

/**
 * Contexto extendido para handlers con parámetros de ruta
 */
export interface HandlerContextWithParams<TQuery = unknown, TBody = unknown, TParams = unknown>
  extends HandlerContext<TQuery, TBody> {
  /**
   * Parámetros de ruta validados (ej: { id: string })
   */
  params: TParams;
}

/**
 * Tipo para función handler con parámetros
 */
type HandlerFnWithParams<TQuery, TBody, TParams, TResponse> = (
  ctx: HandlerContextWithParams<TQuery, TBody, TParams>
) => Promise<TResponse> | TResponse;

/**
 * Configuración extendida para handlers con parámetros
 */
export interface ApiHandlerConfigWithParams<TQuery = unknown, TBody = unknown, TParams = unknown>
  extends ApiHandlerConfig<TQuery, TBody> {
  /**
   * Schema de validación para parámetros de ruta
   */
  paramsSchema?: ZodSchema<TParams>;
}

/**
 * Crea un handler de API con todas las validaciones y middleware aplicados
 *
 * @example
 * ```typescript
 * export const GET = createApiHandler(
 *   {
 *     action: 'list-users',
 *     auth: { required: true, roles: ROLE_GROUPS.MANAGEMENT },
 *     rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
 *     querySchema: userListQuerySchema,
 *   },
 *   async ({ user, query, logger }) => {
 *     logger.info({ userId: user.id }, 'Fetching users');
 *     const users = await userService.getUsers(query);
 *     return users;
 *   }
 * );
 * ```
 */
export function createApiHandler<TQuery = unknown, TBody = unknown, TResponse = unknown>(
  config: ApiHandlerConfig<TQuery, TBody>,
  handler: HandlerFn<TQuery, TBody, TResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const startTime = Date.now();
    
    // 1. Iniciar logging estructurado con contexto completo (senior-logging-pattern)
    const context = logApiStart(request, config.action, {
      query: Object.fromEntries(new URL(request.url).searchParams),
      // Body será sanitizado automáticamente si se incluye después
    });

    try {
      // 2. Rate Limiting
      if (config.rateLimit) {
        const rateLimitResult = await withRateLimit(request, config.rateLimit);
        if (!rateLimitResult.success) {
          logApiError(context, config.action, {
            error: new Error("Rate limit exceeded"),
            errorCode: undefined, // Se detectará automáticamente
          });
          return rateLimitResult.response!;
        }
      }

      // 3. CSRF Validation (para métodos que modifican estado)
      const requiresCsrf =
        config.csrf !== false && ["POST", "PUT", "DELETE", "PATCH"].includes(request.method);
      if (requiresCsrf) {
        const csrfResult = await withCsrf(request);
        if (!csrfResult.success) {
          logApiError(context, config.action, {
            error: new Error("CSRF validation failed"),
            errorCode: undefined,
          });
          return csrfResult.response!;
        }
      }

      // 4. Autenticación
      let user: AuthContext["user"] | undefined;
      let authContext: AuthContext | undefined;
      if (config.auth?.required) {
        const authResult = await withAuth(request, {
          requiredRoles: config.auth.roles,
          allowSelfAccess: config.auth.allowSelfAccess,
        });
        if (!authResult.success) {
          logApiError(context, config.action, {
            error: new Error("Authentication failed"),
            errorCode: undefined,
          });
          return authResult.response!;
        }
        user = authResult.context?.user;
        authContext = authResult.context || undefined;
      }

      // 5. Validación de Query Params
      let query: TQuery = {} as TQuery;
      if (config.querySchema) {
        const searchParams = Object.fromEntries(new URL(request.url).searchParams);
        const result = config.querySchema.safeParse(searchParams);
        if (!result.success) {
          logApiError(context, config.action, {
            error: result.error,
            errorCode: undefined,
            context: { validationType: "query", errors: result.error.issues },
          });
          return NextResponse.json(
            {
              success: false,
              error: "Invalid query parameters",
              details: result.error.flatten(),
            },
            { status: 400 }
          );
        }
        query = result.data;
      }

      // 6. Validación de Body
      let body: TBody = {} as TBody;
      if (config.bodySchema && ["POST", "PUT", "PATCH"].includes(request.method)) {
        try {
          const rawBody = await request.json();
          const result = config.bodySchema.safeParse(rawBody);
          if (!result.success) {
            logApiError(context, config.action, {
              error: result.error,
              errorCode: undefined,
              context: { validationType: "body", errors: result.error.issues },
            });
            return NextResponse.json(
              {
                success: false,
                error: "Invalid request body",
                details: result.error.flatten(),
              },
              { status: 400 }
            );
          }
          body = result.data;
        } catch (error) {
          logApiError(context, config.action, {
            error: error instanceof Error ? error : new Error(String(error)),
            errorCode: undefined,
            context: { validationType: "body", parseError: true },
          });
          return NextResponse.json(
            {
              success: false,
              error: "Invalid JSON in request body",
            },
            { status: 400 }
          );
        }
      }

      // 7. Ejecutar Handler
      const result = await handler({
        request,
        user,
        authContext, // Pasar contexto completo de auth para logDataChange
        query,
        body,
        logger: logger.child({ requestId: context.requestId, action: config.action }),
      });

      // 8. Log de éxito con métricas (senior-logging-pattern)
      const duration = Date.now() - startTime;
      const resultId = result && typeof result === "object" && "id" in result 
        ? String(result.id) 
        : undefined;
      
      logApiSuccess(context, config.action, {
        duration,
        resultId,
        metadata: {
          method: request.method,
          hasUser: !!user,
          userId: user?.id,
        },
      });
      
      // 9. Respuesta exitosa
      // Si el resultado ya es un NextResponse, retornarlo directamente
      if (result instanceof NextResponse) {
        return result;
      }
      
      // Si el resultado tiene metadata de status, usarlo
      if (result && typeof result === "object" && "_meta" in result) {
        const { _meta, ...data } = result as any;
        return NextResponse.json(
          { success: true, data, message: _meta.message },
          { status: _meta.status || 200 }
        );
      }
      
      // Por defecto, envolver en respuesta estándar
      return NextResponse.json({ success: true, data: result });
    } catch (error) {
      // 10. Log de error con contexto completo (senior-logging-pattern)
      logApiError(context, config.action, {
        error: error instanceof Error ? error : new Error(String(error)),
        errorCode: undefined, // Se detectará automáticamente si es AppError
      });
      return handleApiError(error, context);
    }
  };
}

/**
 * Crea un handler de API con soporte para parámetros de ruta dinámicos
 *
 * @example
 * ```typescript
 * // Para rutas como /api/quotations/[id]
 * export const GET = createApiHandlerWithParams(
 *   {
 *     action: 'get-quotation',
 *     auth: { required: true, roles: ROLE_GROUPS.AUTHENTICATED },
 *     rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
 *     paramsSchema: z.object({ id: z.string().min(1) }),
 *   },
 *   async ({ params, user, logger }) => {
 *     const quotation = await quotationService.getQuotationById(params.id);
 *     return quotation;
 *   }
 * );
 * ```
 */
export function createApiHandlerWithParams<
  TQuery = unknown,
  TBody = unknown,
  TParams = unknown,
  TResponse = unknown,
>(
  config: ApiHandlerConfigWithParams<TQuery, TBody, TParams>,
  handler: HandlerFnWithParams<TQuery, TBody, TParams, TResponse>
) {
  return async (
    request: NextRequest,
    { params }: { params: Promise<Record<string, string>> }
  ): Promise<NextResponse> => {
    const startTime = Date.now();

    // 1. Iniciar logging estructurado
    const context = logApiStart(request, config.action, {
      query: Object.fromEntries(new URL(request.url).searchParams),
    });

    try {
      // 2. Rate Limiting
      if (config.rateLimit) {
        const rateLimitResult = await withRateLimit(request, config.rateLimit);
        if (!rateLimitResult.success) {
          logApiError(context, config.action, {
            error: new Error("Rate limit exceeded"),
            errorCode: undefined,
          });
          return rateLimitResult.response!;
        }
      }

      // 3. CSRF Validation
      const requiresCsrf =
        config.csrf !== false && ["POST", "PUT", "DELETE", "PATCH"].includes(request.method);
      if (requiresCsrf) {
        const csrfResult = await withCsrf(request);
        if (!csrfResult.success) {
          logApiError(context, config.action, {
            error: new Error("CSRF validation failed"),
            errorCode: undefined,
          });
          return csrfResult.response!;
        }
      }

      // 4. Autenticación
      let user: AuthContext["user"] | undefined;
      let authContext: AuthContext | undefined;
      if (config.auth?.required) {
        const authResult = await withAuth(request, {
          requiredRoles: config.auth.roles,
          allowSelfAccess: config.auth.allowSelfAccess,
        });
        if (!authResult.success) {
          logApiError(context, config.action, {
            error: new Error("Authentication failed"),
            errorCode: undefined,
          });
          return authResult.response!;
        }
        user = authResult.context?.user;
        authContext = authResult.context || undefined;
      }

      // 5. Validación de Parámetros de Ruta
      const resolvedParams = await params;
      let validatedParams: TParams = {} as TParams;
      if (config.paramsSchema) {
        const result = config.paramsSchema.safeParse(resolvedParams);
        if (!result.success) {
          logApiError(context, config.action, {
            error: result.error,
            errorCode: undefined,
            context: { validationType: "params", errors: result.error.issues },
          });
          return NextResponse.json(
            {
              success: false,
              error: "Parámetros inválidos",
              details: result.error.flatten(),
            },
            { status: 400 }
          );
        }
        validatedParams = result.data;
      } else {
        validatedParams = resolvedParams as TParams;
      }

      // 6. Validación de Query Params
      let query: TQuery = {} as TQuery;
      if (config.querySchema) {
        const searchParams = Object.fromEntries(new URL(request.url).searchParams);
        const result = config.querySchema.safeParse(searchParams);
        if (!result.success) {
          logApiError(context, config.action, {
            error: result.error,
            errorCode: undefined,
            context: { validationType: "query", errors: result.error.issues },
          });
          return NextResponse.json(
            {
              success: false,
              error: "Invalid query parameters",
              details: result.error.flatten(),
            },
            { status: 400 }
          );
        }
        query = result.data;
      }

      // 7. Validación de Body
      let body: TBody = {} as TBody;
      if (config.bodySchema && ["POST", "PUT", "PATCH"].includes(request.method)) {
        try {
          const rawBody = await request.json();
          const result = config.bodySchema.safeParse(rawBody);
          if (!result.success) {
            logApiError(context, config.action, {
              error: result.error,
              errorCode: undefined,
              context: { validationType: "body", errors: result.error.issues },
            });
            return NextResponse.json(
              {
                success: false,
                error: "Datos de entrada inválidos",
                details: result.error.flatten(),
              },
              { status: 400 }
            );
          }
          body = result.data;
        } catch (error) {
          logApiError(context, config.action, {
            error: error instanceof Error ? error : new Error(String(error)),
            errorCode: undefined,
            context: { validationType: "body", parseError: true },
          });
          return NextResponse.json(
            {
              success: false,
              error: "Invalid JSON in request body",
            },
            { status: 400 }
          );
        }
      }

      // 8. Ejecutar Handler
      const result = await handler({
        request,
        user,
        authContext,
        query,
        body,
        params: validatedParams,
        logger: logger.child({ requestId: context.requestId, action: config.action }),
      });

      // 9. Log de éxito
      const duration = Date.now() - startTime;
      const resultId =
        result && typeof result === "object" && "id" in result ? String(result.id) : undefined;

      logApiSuccess(context, config.action, {
        duration,
        resultId,
        metadata: {
          method: request.method,
          hasUser: !!user,
          userId: user?.id,
          params: resolvedParams,
        },
      });

      // 10. Respuesta exitosa
      if (result instanceof NextResponse) {
        return result;
      }

      if (result && typeof result === "object" && "_meta" in result) {
        const { _meta, ...data } = result as { _meta: { message?: string; status?: number } };
        return NextResponse.json(
          { success: true, data, message: _meta.message },
          { status: _meta.status || 200 }
        );
      }

      return NextResponse.json({ success: true, data: result });
    } catch (error) {
      logApiError(context, config.action, {
        error: error instanceof Error ? error : new Error(String(error)),
        errorCode: undefined,
      });
      return handleApiError(error, context);
    }
  };
}
