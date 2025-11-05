/**
 * Servicio HTTP con manejo automático de tokens JWT
 */

interface RequestOptions extends RequestInit {
  requireAuth?: boolean;
}

class HttpService {
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || "";
  }

  private getAuthHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    // El token se envía automáticamente desde cookies HttpOnly
    // No necesitamos leerlo desde localStorage ni agregarlo manualmente
    // El servidor lo leerá automáticamente de las cookies

    return headers;
  }

  async request<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { requireAuth = true, ...fetchOptions } = options;

    const url = `${this.baseURL}${endpoint}`;

    console.log("🔶 [HTTP-SERVICE] Iniciando petición:", {
      method: fetchOptions.method || "GET",
      url,
      requireAuth,
    });

    const headers = {
      ...this.getAuthHeaders(),
      ...fetchOptions.headers,
    };

    console.log("🔶 [HTTP-SERVICE] Headers:", headers);

    // Para requireAuth, el token se envía automáticamente desde cookies HttpOnly
    // No necesitamos verificar localStorage

    try {
      console.log("🔶 [HTTP-SERVICE] Ejecutando fetch...");
      const response = await fetch(url, {
        ...fetchOptions,
        headers,
        credentials: "include", // Incluir cookies automáticamente (incluyendo HttpOnly)
      });

      console.log("🔶 [HTTP-SERVICE] Fetch completado, procesando respuesta...");

      console.log("🔶 [HTTP-SERVICE] Respuesta recibida:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
      });

      // Si la respuesta es 401, manejar ANTES de parsear JSON
      // Esto evita ciclos infinitos en páginas públicas como la landing
      if (response.status === 401) {
        console.log("⚠️ [HTTP-SERVICE] Respuesta 401, usuario no autenticado");
        // Limpiar cualquier dato local residual
        if (typeof window !== "undefined") {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("user");
        }

        // Intentar parsear JSON si existe, sino usar valores por defecto
        let errorMessage = "Usuario no autenticado";
        let errorDetails: any = {};

        try {
          // Clonar la respuesta para poder leer el texto sin consumir el body
          const clonedResponse = response.clone();
          const text = await clonedResponse.text();
          if (text && text.trim()) {
            try {
              const parsedData = JSON.parse(text);
              // El middleware puede retornar error o message
              if (parsedData && typeof parsedData === "object") {
                errorMessage = parsedData.error || parsedData.message || errorMessage;
                // Solo incluir details si existen y no están vacíos
                if (parsedData.details && Object.keys(parsedData.details).length > 0) {
                  errorDetails = parsedData.details;
                } else if (parsedData.code) {
                  errorDetails = { code: parsedData.code };
                }
              }
            } catch (jsonError) {
              // Si el JSON no es válido, usar el texto como mensaje
              console.log("⚠️ [HTTP-SERVICE] JSON inválido en respuesta 401:", jsonError);
              errorMessage = text.substring(0, 100) || errorMessage;
            }
          }
        } catch (cloneError) {
          // Si no se puede clonar o leer, usar valores por defecto
          console.log(
            "⚠️ [HTTP-SERVICE] No se pudo leer respuesta 401, usando valores por defecto"
          );
        }

        // Asegurar que siempre tenemos un error válido con estructura correcta
        // Validar que errorMessage no esté vacío
        if (!errorMessage || errorMessage.trim() === "") {
          errorMessage = "Usuario no autenticado";
        }

        const unauthError = {
          success: false,
          error: errorMessage,
          errorCode: "UNAUTHORIZED" as any,
          statusCode: 401,
          details: errorDetails || {},
        };

        // Lanzar error formateado sin redirección automática
        throw unauthError;
      }

      console.log("🔶 [HTTP-SERVICE] Parseando JSON...");
      const data = await response.json();
      console.log("🔶 [HTTP-SERVICE] Datos parseados:", {
        success: data.success,
        hasData: !!data.data,
        hasError: !!data.error,
      });

      if (!response.ok) {
        console.log("❌ [HTTP-SERVICE] Respuesta no OK:", data.error);

        // Si la respuesta tiene formato estandarizado de error, preservarlo
        if (data.success === false && data.errorCode) {
          const apiError = {
            success: false,
            error: data.error || `Error ${response.status}`,
            errorCode: data.errorCode,
            statusCode: data.statusCode || response.status,
            details: data.details,
          };
          throw apiError;
        }

        // Si no, crear error con formato estandarizado
        throw {
          success: false,
          error: data.error || `Error ${response.status}`,
          errorCode: (data.errorCode as any) || "INTERNAL_ERROR",
          statusCode: response.status,
          details: data.details,
        };
      }

      console.log("✅ [HTTP-SERVICE] Petición exitosa");
      return data;
    } catch (error) {
      // Logging detallado para diagnóstico - SOLO en desarrollo
      if (process.env.NODE_ENV === "development" || typeof window !== "undefined") {
        console.log("🔍 [HTTP-SERVICE] Catch block - tipo de error:", typeof error);
        console.log("🔍 [HTTP-SERVICE] Catch block - error es Error?", error instanceof Error);
        console.log(
          "🔍 [HTTP-SERVICE] Catch block - error es objeto?",
          error && typeof error === "object"
        );
        console.log(
          "🔍 [HTTP-SERVICE] Catch block - tiene errorCode?",
          error && typeof error === "object" && "errorCode" in error
        );
        console.log(
          "🔍 [HTTP-SERVICE] Catch block - Object.keys:",
          error && typeof error === "object" ? Object.keys(error) : []
        );
        console.log("🔍 [HTTP-SERVICE] Catch block - contenido:", error);
        console.log(
          "🔍 [HTTP-SERVICE] Catch block - JSON.stringify:",
          error ? JSON.stringify(error) : "null"
        );
      }

      // PRIMERO: Verificar si es un objeto vacío (esto puede ocurrir antes de otras verificaciones)
      if (
        error &&
        typeof error === "object" &&
        Object.keys(error).length === 0 &&
        !(error instanceof Error)
      ) {
        console.warn("⚠️ [HTTP-SERVICE] Error vacío {} detectado, formateando...");
        throw {
          success: false,
          error: "Error desconocido en la petición",
          errorCode: "INTERNAL_ERROR" as any,
          statusCode: 500,
          details: {
            originalError: "Empty object",
            errorType: typeof error,
            errorConstructor: error?.constructor?.name,
          },
        };
      }

      // Si ya es un error formateado (con errorCode), re-lanzarlo directamente
      if (error && typeof error === "object" && "errorCode" in error) {
        // Verificar que el error tiene la estructura correcta
        const formattedError = error as any;
        if (!formattedError.error || formattedError.error === "") {
          formattedError.error = "Error desconocido";
        }
        if (!formattedError.statusCode) {
          formattedError.statusCode = 500;
        }
        if (!formattedError.errorCode) {
          formattedError.errorCode = "INTERNAL_ERROR";
        }

        // No loguear errores 401 como errores - son esperados en páginas públicas
        if (formattedError.statusCode === 401) {
          console.log(
            "⚠️ [HTTP-SERVICE] Usuario no autenticado (401) - esto es normal en páginas públicas"
          );
        } else {
          console.error("❌ [HTTP-SERVICE] Error en petición:", formattedError);
        }
        throw formattedError;
      }

      // Si el error es un objeto vacío o sin propiedades, formatearlo
      // También verificar si tiene propiedades pero están ocultas (no enumerables)
      const errorKeys = error && typeof error === "object" ? Object.keys(error) : [];
      const hasErrorCode = error && typeof error === "object" && "errorCode" in error;

      if (error && typeof error === "object" && !hasErrorCode && errorKeys.length === 0) {
        console.warn("⚠️ [HTTP-SERVICE] Error vacío detectado, formateando...");
        throw {
          success: false,
          error: "Error desconocido en la petición",
          errorCode: "INTERNAL_ERROR" as any,
          statusCode: 500,
          details: {
            originalError: "Empty object",
            errorType: typeof error,
            errorConstructor: error?.constructor?.name,
            errorString: String(error),
            errorJSON: JSON.stringify(error),
          },
        };
      }

      // Si el error tiene la propiedad errorCode pero no es enumerable, intentar acceder directamente
      if (error && typeof error === "object" && !hasErrorCode) {
        // Intentar acceder a propiedades comunes que podrían no ser enumerables
        const errorObj = error as any;
        if (errorObj.errorCode || errorObj.statusCode || errorObj.error) {
          // El error tiene estructura pero no es enumerable, formatearlo
          throw {
            success: false,
            error: errorObj.error || "Error desconocido",
            errorCode: errorObj.errorCode || "INTERNAL_ERROR",
            statusCode: errorObj.statusCode || 500,
            details: errorObj.details || { originalError: errorObj },
          };
        }
      }

      // Si es un error de red o parseo, formatearlo
      if (error instanceof TypeError && error.message.includes("fetch")) {
        console.error("❌ [HTTP-SERVICE] Error de red:", error);
        throw {
          success: false,
          error: "Error de conexión. Verifica tu conexión a internet.",
          errorCode: "EXTERNAL_SERVICE_ERROR" as any,
          statusCode: 0,
          details: { type: "network_error", message: error.message },
        };
      }

      // Si es un error de JSON parse
      if (error instanceof SyntaxError) {
        console.error("❌ [HTTP-SERVICE] Error al parsear JSON:", error);
        throw {
          success: false,
          error: "Error al procesar la respuesta del servidor",
          errorCode: "INTERNAL_ERROR" as any,
          statusCode: 500,
          details: { type: "parse_error", message: error.message },
        };
      }

      // Error genérico - siempre loguear con más detalle
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorDetails =
        error instanceof Error
          ? {
              name: error.name,
              message: error.message,
              stack: error.stack,
            }
          : { originalError: String(error) };

      console.error("❌ [HTTP-SERVICE] Error desconocido:", {
        error: errorMessage,
        details: errorDetails,
        type: typeof error,
        isError: error instanceof Error,
      });

      throw {
        success: false,
        error: errorMessage || "Error desconocido",
        errorCode: "INTERNAL_ERROR" as any,
        statusCode: 500,
        details: errorDetails,
      };
    }
  }

  // Métodos de conveniencia
  async get<T = any>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  async post<T = any>(endpoint: string, data?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T = any>(endpoint: string, data?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T = any>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  }
}

export const httpService = new HttpService();
export default httpService;
