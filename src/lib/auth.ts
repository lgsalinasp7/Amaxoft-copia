import {
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
  AuthResponse,
  UserRole,
} from "@/types/auth";
import { MockAuthService } from "./auth-mock";
import { httpService } from "./http";
import { logger } from "./logger";
import { transformUserToAuthUser } from "./user-transformers";

// En el cliente, siempre usar los endpoints reales (no mock)
// El mock solo se usa en tests o cuando explícitamente se configura
const isDatabaseConfigured = typeof window !== "undefined" ? true : !!process.env.DATABASE_URL;

/**
 * Helper para manejar errores de autenticación de forma consistente
 */
function handleAuthError(error: unknown, context: string): null {
  // Si es un 401, es normal (usuario no autenticado) - no es un error
  if (error && typeof error === "object" && ("statusCode" in error || "errorCode" in error)) {
    const statusCode =
      "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : undefined;
    const errorCode =
      "errorCode" in error && typeof error.errorCode === "string" ? error.errorCode : undefined;
    if (statusCode === 401 || errorCode === "UNAUTHORIZED") {
      return null; // Usuario no autenticado, retornar null silenciosamente
    }
  }

  // Solo loguear errores reales (no 401) y solo si hay información útil
  if (error && typeof error === "object") {
    const errorMessage =
      ("error" in error && typeof error.error === "string" ? error.error : undefined) ||
      ("message" in error && typeof error.message === "string" ? error.message : undefined) ||
      "Error desconocido";
    const errorCode =
      ("errorCode" in error && typeof error.errorCode === "string" ? error.errorCode : undefined) ||
      ("code" in error && typeof error.code === "string" ? error.code : undefined) ||
      "UNKNOWN_ERROR";
    const statusCode =
      ("statusCode" in error && typeof error.statusCode === "number"
        ? error.statusCode
        : undefined) ||
      ("status" in error && typeof error.status === "number" ? error.status : undefined);

    // Solo loguear si no es un error esperado o si hay información útil
    if (statusCode && statusCode !== 401) {
      const details =
        "details" in error && typeof error.details === "object" && error.details !== null
          ? (error.details as Record<string, unknown>)
          : {};
      logger.error(
        {
          message: errorMessage,
          code: errorCode,
          statusCode: statusCode,
          details,
        },
        `Error in ${context}`
      );
    }
  } else if (error instanceof Error) {
    logger.error({ error: error.message }, `Error in ${context}`);
  } else if (error) {
    logger.error({ error: String(error) }, `Error in ${context}`);
  }

  return null;
}

function extractAuthErrorMessage(error: unknown, fallback: string = "Error desconocido"): string {
  if (error && typeof error === "object") {
    if ("error" in error && typeof (error as any).error === "string") {
      return (error as any).error;
    }
    if (error instanceof Error) {
      return error.message;
    }
    if ("message" in error && typeof (error as any).message === "string") {
      return (error as any).message;
    }
    try {
      return JSON.stringify(error);
    } catch {
      return String(error);
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    // Normalizar errores desconocidos
    if (error.trim().toLowerCase() === "unknown error") {
      return fallback;
    }
    return error;
  }

  return fallback;
}

export class AuthService {
  // Obtener usuario actual
  static async getCurrentUser(): Promise<AuthUser | null> {
    if (!isDatabaseConfigured) {
      return MockAuthService.getCurrentUser();
    }

    try {
      // #region agent log (debug-session)
      fetch("http://127.0.0.1:7242/ingest/27ec3928-aff3-4645-a1a6-ea6c2289c6f8", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "debug-session",
          runId: "post-fix",
          hypothesisId: "H4",
          location: "src/lib/auth.ts:AuthService.getCurrentUser:entry",
          message: "AuthService.getCurrentUser called",
          data: {
            isDatabaseConfigured,
            isBrowser: typeof window !== "undefined",
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
      // #endregion

      // Verificar autenticación llamando al endpoint /api/auth/me
      // El token se lee automáticamente desde cookies HttpOnly por el servidor
      if (typeof window !== "undefined") {
        const response = await httpService.get("/api/auth/me", { requireAuth: true });

        if (response.success && response.data && response.data.user) {
          // Transformar respuesta del API a AuthUser usando helper
          // El endpoint retorna { success: true, data: { user: {...} } }
          // #region agent log (debug-session)
          fetch("http://127.0.0.1:7242/ingest/27ec3928-aff3-4645-a1a6-ea6c2289c6f8", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: "debug-session",
              runId: "post-fix",
              hypothesisId: "H4",
              location: "src/lib/auth.ts:AuthService.getCurrentUser:success",
              message: "AuthService.getCurrentUser got user response",
              data: {
                responseSuccess: !!response?.success,
                hasUser: !!response?.data?.user,
              },
              timestamp: Date.now(),
            }),
          }).catch(() => {});
          // #endregion
          return transformUserToAuthUser(response.data.user);
        }
      }
      return null;
    } catch (error: unknown) {
      return handleAuthError(error, "getCurrentUser");
    }
  }

  // Iniciar sesión
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    if (!isDatabaseConfigured) {
      return MockAuthService.login(credentials);
    }

    try {
      // Llamar al endpoint de login usando el servicio HTTP
      const data = await httpService.post("/api/auth/login", credentials, { requireAuth: false });

      if (!data.success) {
        return {
          user: null,
          session: null,
          error: data.error || "Error al iniciar sesión",
        };
      }

      // El token se guarda automáticamente en cookie HttpOnly por el servidor
      // No necesitamos guardar nada en localStorage

      const authUser = transformUserToAuthUser(data.data.user);

      return {
        user: authUser,
        session: { access_token: "stored-in-http-only-cookie" },
      };
    } catch (error) {
      return {
        user: null,
        session: null,
        error: extractAuthErrorMessage(error),
      };
    }
  }

  // Registro
  static async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    if (process.env.NODE_ENV === "development") {
      logger.debug(
        {
          email: credentials.email,
          userType: credentials.userType,
        },
        "Register called"
      );
    }

    if (!isDatabaseConfigured) {
      if (process.env.NODE_ENV === "development") {
        logger.warn({}, "Database not configured, using mock");
      }
      return MockAuthService.register(credentials);
    }

    try {
      if (process.env.NODE_ENV === "development") {
        logger.debug({ email: credentials.email }, "Calling register endpoint");
      }

      const data = await httpService.post("/api/auth/register", credentials, {
        requireAuth: false,
      });

      if (!data.success) {
        logger.warn({ error: data.error }, "Register failed");
        return {
          user: null,
          session: null,
          error: data.error || "Error al registrarse",
        };
      }

      // El token se guarda automáticamente en cookie HttpOnly por el servidor
      // No necesitamos guardar nada en localStorage

      const authUser = transformUserToAuthUser(data.data.user);

      if (process.env.NODE_ENV === "development") {
        logger.info(
          { userId: authUser.id, email: authUser.email },
          "Register completed successfully"
        );
      }

      return {
        user: authUser,
        session: { access_token: data.data.accessToken },
      };
    } catch (error: unknown) {
      // Extraer mensaje de error correctamente
      let errorMessage = "Error desconocido";

      if (error && typeof error === "object") {
        // Errores del httpService tienen estructura { error, errorCode, statusCode }
        if ("error" in error && typeof error.error === "string") {
          errorMessage = error.error;
        } else if (error instanceof Error) {
          errorMessage = error.message;
        } else if ("message" in error && typeof error.message === "string") {
          errorMessage = error.message;
        } else {
          // Último recurso: intentar convertir a string de forma segura
          try {
            errorMessage = JSON.stringify(error);
          } catch {
            errorMessage = String(error);
          }
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      // Solo loguear en desarrollo o si es un error real (no 409 esperado)
      if (process.env.NODE_ENV === "development") {
        logger.error(
          {
            error: errorMessage,
            errorCode:
              error &&
              typeof error === "object" &&
              "errorCode" in error &&
              typeof error.errorCode === "string"
                ? error.errorCode
                : undefined,
            statusCode:
              error &&
              typeof error === "object" &&
              "statusCode" in error &&
              typeof error.statusCode === "number"
                ? error.statusCode
                : undefined,
            errorType: typeof error,
          },
          "Register exception"
        );
      } else if (
        error &&
        typeof error === "object" &&
        "statusCode" in error &&
        typeof error.statusCode === "number" &&
        error.statusCode !== 409
      ) {
        // En producción, solo loguear errores inesperados (no 409)
        logger.error(
          {
            error: errorMessage,
            errorCode:
              "errorCode" in error && typeof error.errorCode === "string"
                ? error.errorCode
                : undefined,
            statusCode:
              "statusCode" in error && typeof error.statusCode === "number"
                ? error.statusCode
                : undefined,
          },
          "Register exception"
        );
      }

      // Si es un error EMAIL_EXISTS, incluir información adicional si está disponible
      const errorResponse: AuthResponse & {
        errorData?: {
          hasPassword?: boolean;
          options?: unknown;
          existingUser?: unknown;
        };
      } = {
        user: {
          id: "",
          email: credentials.email,
          role: "USST" as UserRole,
        },
        session: null,
        error: errorMessage,
      };

      // Si el error tiene información adicional (hasPassword, options), incluirla
      if (
        error &&
        typeof error === "object" &&
        "errorCode" in error &&
        error.errorCode === "EMAIL_EXISTS"
      ) {
        errorResponse.errorData = {
          hasPassword:
            "hasPassword" in error && typeof error.hasPassword === "boolean"
              ? error.hasPassword
              : undefined,
          options: "options" in error ? error.options : undefined,
          existingUser: "existingUser" in error ? error.existingUser : undefined,
        };
      }

      return errorResponse;
    }
  }

  // Cerrar sesión
  static async logout(): Promise<{ error?: string }> {
    if (!isDatabaseConfigured) {
      return MockAuthService.logout();
    }

    try {
      // Llamar al endpoint de logout para limpiar la cookie HttpOnly en el servidor
      if (typeof window !== "undefined") {
        try {
          await httpService.post("/api/auth/logout", {}, { requireAuth: true });
        } catch (error) {
          // Si falla, log para debugging pero no falla el logout
          logger.warn(
            { error: error instanceof Error ? error.message : String(error) },
            "Error al llamar endpoint de logout"
          );
        }
      }

      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Error desconocido" };
    }
  }

  // Verificar si el usuario está autenticado
  // Implementación: verifica si hay un usuario actual
  static async isAuthenticated(): Promise<boolean> {
    if (!isDatabaseConfigured) {
      return MockAuthService.isAuthenticated();
    }

    try {
      const user = await this.getCurrentUser();
      return user !== null;
    } catch (error) {
      return false;
    }
  }

  // Obtener sesión actual
  // Implementación: retorna el usuario actual como sesión
  static async getSession() {
    if (!isDatabaseConfigured) {
      return MockAuthService.getSession();
    }

    try {
      const user = await this.getCurrentUser();
      return user ? { user } : null;
    } catch (error) {
      return null;
    }
  }
}
