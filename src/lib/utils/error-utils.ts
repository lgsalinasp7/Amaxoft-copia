/**
 * Utilidades de Error
 *
 * Funciones reutilizables para extraer, formatear y sanitizar errores.
 * Útil para logging seguro y manejo consistente de errores.
 */

/**
 * Extrae el mensaje de error de diferentes tipos de errores
 * @param error - Error desconocido (string, Error, objeto con error/message)
 * @param fallback - Mensaje por defecto si no se puede extraer
 * @returns Mensaje de error como string
 */
export function extractErrorMessage(
  error: unknown,
  fallback: string = "Error desconocido"
): string {
  // String directo
  if (typeof error === "string") {
    return error;
  }

  // Error estándar
  if (error instanceof Error) {
    return error.message;
  }

  // Objeto con propiedad error
  if (isErrorObject(error)) {
    return error.error;
  }

  // Objeto con propiedad message
  if (isMessageObject(error)) {
    return error.message;
  }

  // Fallback
  return fallback;
}

/**
 * Type guard para verificar si un objeto tiene propiedad 'error' de tipo string
 */
function isErrorObject(value: unknown): value is { error: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof (value as { error: unknown }).error === "string"
  );
}

/**
 * Type guard para verificar si un objeto tiene propiedad 'message' de tipo string
 */
function isMessageObject(value: unknown): value is { message: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof (value as { message: unknown }).message === "string"
  );
}

/**
 * Sanitiza un error para logging seguro
 * Elimina información sensible y stack traces en producción
 * @param error - Error a sanitizar
 * @returns Objeto con información del error sin datos sensibles
 */
export function sanitizeErrorForLog(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      // No incluir stack en producción para reducir tamaño de logs
      ...(process.env.NODE_ENV !== "production" && { stack: error.stack }),
    };
  }

  // Si es un objeto con propiedades conocidas
  if (error && typeof error === "object") {
    const sanitized: Record<string, unknown> = {};

    // Incluir propiedades seguras
    if ("name" in error && typeof error.name === "string") {
      sanitized.name = error.name;
    }
    if ("message" in error && typeof error.message === "string") {
      sanitized.message = error.message;
    }
    if ("code" in error && typeof error.code === "string") {
      sanitized.code = error.code;
    }
    if ("statusCode" in error && typeof error.statusCode === "number") {
      sanitized.statusCode = error.statusCode;
    }

    // Stack solo en desarrollo
    if (
      process.env.NODE_ENV !== "production" &&
      "stack" in error &&
      typeof error.stack === "string"
    ) {
      sanitized.stack = error.stack;
    }

    return sanitized;
  }

  // Fallback: convertir a string
  return { raw: String(error) };
}

/**
 * Verifica si un error es un error de validación (ZodError)
 * @param error - Error a verificar
 * @returns true si es un error de validación
 */
export function isValidationError(
  error: unknown
): error is { issues: Array<{ path: string[]; message: string }> } {
  return (
    typeof error === "object" &&
    error !== null &&
    "issues" in error &&
    Array.isArray((error as { issues: unknown }).issues)
  );
}

/**
 * Formatea errores de validación para respuesta API
 * @param error - Error de validación (ZodError)
 * @returns Objeto formateado con detalles de validación
 */
export function formatValidationError(error: {
  issues: Array<{ path: string[]; message: string }>;
}): {
  error: string;
  details: Array<{ path: string[]; message: string }>;
} {
  return {
    error: "Datos de entrada inválidos",
    details: error.issues.map((issue) => ({
      path: issue.path,
      message: issue.message,
    })),
  };
}

/**
 * Verifica si un error es un error de validación (ZodError)
 * @param error - Error a verificar
 * @returns true si es un error de validación
 */
export function isValidationError(
  error: unknown
): error is { issues: Array<{ path: string[]; message: string }> } {
  return (
    typeof error === "object" &&
    error !== null &&
    "issues" in error &&
    Array.isArray((error as { issues: unknown }).issues)
  );
}
