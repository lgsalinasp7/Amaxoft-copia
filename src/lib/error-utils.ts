/**
 * Utilidades para formatear y trabajar con errores en el frontend
 */

import { ErrorCode } from "./errors";

/**
 * Interfaz para errores de API en el frontend
 */
export interface ApiError {
  success: false;
  error: string;
  errorCode: ErrorCode;
  statusCode: number;
  details?: any;
}

/**
 * Determina si un error es crítico (requiere modal)
 */
export function isCriticalError(statusCode: number, errorCode: ErrorCode): boolean {
  // Errores críticos: 500, errores de sistema
  if (statusCode >= 500) return true;
  if (errorCode === ErrorCode.EXTERNAL_SERVICE_ERROR) return true;
  if (errorCode === ErrorCode.DATABASE_ERROR) return true;
  if (errorCode === ErrorCode.EMAIL_SERVICE_ERROR) return true;
  if (errorCode === ErrorCode.PAYMENT_SERVICE_ERROR) return true;

  return false;
}

/**
 * Determina si un error es simple (solo requiere toast)
 */
export function isSimpleError(statusCode: number, errorCode: ErrorCode): boolean {
  // Errores simples: validación, no encontrado, no autorizado
  return statusCode < 500 && !isCriticalError(statusCode, errorCode);
}

/**
 * Obtiene un título descriptivo para el error según su código
 */
export function getErrorTitle(errorCode: ErrorCode): string {
  const titles: Record<ErrorCode, string> = {
    [ErrorCode.VALIDATION_ERROR]: "Error de Validación",
    [ErrorCode.INVALID_INPUT]: "Entrada Inválida",
    [ErrorCode.MISSING_REQUIRED_FIELD]: "Campo Requerido",
    [ErrorCode.INVALID_FORMAT]: "Formato Inválido",
    [ErrorCode.UNAUTHORIZED]: "No Autorizado",
    [ErrorCode.INVALID_CREDENTIALS]: "Credenciales Inválidas",
    [ErrorCode.TOKEN_EXPIRED]: "Sesión Expirada",
    [ErrorCode.TOKEN_INVALID]: "Token Inválido",
    [ErrorCode.SESSION_EXPIRED]: "Sesión Expirada",
    [ErrorCode.PASSWORD_RESET_REQUIRED]: "Reinicio de Contraseña Requerido",
    [ErrorCode.FORBIDDEN]: "Acceso Denegado",
    [ErrorCode.CSRF_TOKEN_INVALID]: "Token CSRF Inválido",
    [ErrorCode.INSUFFICIENT_PERMISSIONS]: "Permisos Insuficientes",
    [ErrorCode.ROLE_NOT_ALLOWED]: "Rol No Permitido",
    [ErrorCode.NOT_FOUND]: "No Encontrado",
    [ErrorCode.RESOURCE_NOT_FOUND]: "Recurso No Encontrado",
    [ErrorCode.USER_NOT_FOUND]: "Usuario No Encontrado",
    [ErrorCode.PRODUCT_NOT_FOUND]: "Producto No Encontrado",
    [ErrorCode.QUOTATION_NOT_FOUND]: "Cotización No Encontrada",
    [ErrorCode.ORDER_NOT_FOUND]: "Orden No Encontrada",
    [ErrorCode.DUPLICATE_ENTRY]: "Entrada Duplicada",
    [ErrorCode.EMAIL_EXISTS]: "Email Ya Existe",
    [ErrorCode.SKU_EXISTS]: "SKU Ya Existe",
    [ErrorCode.RESOURCE_ALREADY_EXISTS]: "Recurso Ya Existe",
    [ErrorCode.RATE_LIMIT_EXCEEDED]: "Límite Excedido",
    [ErrorCode.TOO_MANY_REQUESTS]: "Demasiadas Solicitudes",
    [ErrorCode.INTERNAL_ERROR]: "Error Interno",
    [ErrorCode.DATABASE_ERROR]: "Error en Base de Datos",
    [ErrorCode.EXTERNAL_SERVICE_ERROR]: "Error en Servicio Externo",
    [ErrorCode.EMAIL_SERVICE_ERROR]: "Error en Servicio de Email",
    [ErrorCode.PAYMENT_SERVICE_ERROR]: "Error en Servicio de Pago",
  };

  return titles[errorCode] || "Error";
}

/**
 * Formatea detalles de error para mostrar al usuario
 */
export function formatErrorDetails(details: any): string | undefined {
  if (!details) return undefined;

  if (Array.isArray(details)) {
    // Array de errores de validación
    return details
      .map((err: any) => {
        if (typeof err === "string") return err;
        if (err.field && err.message) return `${err.field}: ${err.message}`;
        return JSON.stringify(err);
      })
      .join("\n");
  }

  if (typeof details === "object") {
    // Objeto de detalles
    const entries = Object.entries(details)
      .map(([key, value]) => `${key}: ${value}`)
      .join(", ");
    return entries || undefined;
  }

  return String(details);
}

/**
 * Extrae mensaje de error de diferentes formatos
 */
export function extractErrorMessage(error: unknown): string {
  if (typeof error === "string") return error;

  if (error && typeof error === "object") {
    // Error de API
    if ("error" in error && typeof error.error === "string") {
      return error.error;
    }

    // Error estándar
    if ("message" in error && typeof error.message === "string") {
      return error.message;
    }
  }

  return "Ha ocurrido un error inesperado";
}

/**
 * Extrae código de error de diferentes formatos
 */
export function extractErrorCode(error: unknown): ErrorCode | undefined {
  if (error && typeof error === "object" && "errorCode" in error) {
    return error.errorCode as ErrorCode;
  }

  return undefined;
}

/**
 * Extrae status code de diferentes formatos
 */
export function extractStatusCode(error: unknown): number {
  if (error && typeof error === "object") {
    if ("statusCode" in error && typeof error.statusCode === "number") {
      return error.statusCode;
    }
    if ("status" in error && typeof error.status === "number") {
      return error.status;
    }
  }

  return 500; // Default a error interno
}
