/**
 * Tipos base compartidos entre módulos
 */

/**
 * Entidad base con ID y timestamps
 */
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Respuesta paginada genérica
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Respuesta de API estándar
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    timestamp: string;
    requestId?: string;
  };
}

/**
 * Parámetros de paginación
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

/**
 * Parámetros de filtro genéricos
 */
export interface FilterParams {
  search?: string;
  status?: string;
  startDate?: Date;
  endDate?: Date;
}

/**
 * Estado de operación asíncrona
 */
export interface AsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Resultado de operación
 */
export type Result<T, E = Error> = { success: true; data: T } | { success: false; error: E };

/**
 * Información de usuario en contexto
 */
export interface UserContext {
  id: string;
  email: string;
  name: string;
  role: string;
}

/**
 * Información de tenant en contexto
 */
export interface TenantContext {
  id: string;
  slug: string;
  name: string;
  status: "PENDING" | "ACTIVE" | "SUSPENDED" | "CANCELLED";
  plan: string; // SKU del producto (ej: "ADM-001", "BASIC", etc.)
  createdAt?: string;
  updatedAt?: string;
}
