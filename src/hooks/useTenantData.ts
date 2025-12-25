/**
 * Hook para Datos del Tenant Actual
 *
 * Centraliza la lógica de carga y gestión de datos del tenant.
 * Incluye caching, manejo de errores y estados de carga.
 *
 * @example
 * ```tsx
 * const { tenant, isLoading, error, refetch } = useTenantData('mi-empresa');
 *
 * if (isLoading) return <Spinner />;
 * if (error) return <Error message={error} />;
 *
 * return <Dashboard tenant={tenant} />;
 * ```
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { httpService } from "@/lib/http";

export interface TenantData {
  id: string;
  slug: string;
  name: string;
  status: "ACTIVE" | "SUSPENDED" | "PENDING" | "CANCELLED";
  connectionUrl?: string;
  plan?: {
    id: string;
    name: string;
    maxUsers: number;
    maxProjects: number;
  };
  settings?: {
    logo?: string;
    primaryColor?: string;
    timezone?: string;
    locale?: string;
  };
  stats?: {
    usersCount: number;
    projectsCount: number;
    ordersCount: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface UseTenantDataOptions {
  /** Tiempo de cache en milisegundos (default: 5 minutos) */
  cacheMs?: number;
  /** Si debe cargar automáticamente al montar (default: true) */
  autoFetch?: boolean;
  /** Si debe incluir estadísticas (default: false) */
  includeStats?: boolean;
}

interface UseTenantDataReturn {
  /** Datos del tenant */
  tenant: TenantData | null;
  /** Estado de carga */
  isLoading: boolean;
  /** Mensaje de error si existe */
  error: string | null;
  /** Función para recargar datos */
  refetch: () => Promise<void>;
  /** Función para actualizar el cache */
  invalidateCache: () => void;
  /** Indica si el tenant está activo */
  isActive: boolean;
  /** Indica si los datos vienen del cache */
  isFromCache: boolean;
}

// Cache global para tenants
const tenantCache = new Map<
  string,
  {
    data: TenantData;
    timestamp: number;
  }
>();

export function useTenantData(
  slug: string | null | undefined,
  options: UseTenantDataOptions = {}
): UseTenantDataReturn {
  const { cacheMs = 5 * 60 * 1000, autoFetch = true, includeStats = false } = options;

  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFromCache, setIsFromCache] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Función para obtener datos del tenant
  const fetchTenant = useCallback(async () => {
    if (!slug) {
      setTenant(null);
      setError(null);
      return;
    }

    // Verificar cache
    const cacheKey = `${slug}_${includeStats}`;
    const cached = tenantCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < cacheMs) {
      setTenant(cached.data);
      setIsFromCache(true);
      setError(null);
      return;
    }

    // Cancelar request anterior si existe
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsLoading(true);
    setError(null);
    setIsFromCache(false);

    try {
      const params = new URLSearchParams();
      if (includeStats) {
        params.append("includeStats", "true");
      }

      const queryString = params.toString();
      const url = `/api/tenant/${slug}${queryString ? `?${queryString}` : ""}`;

      const response = await httpService.get<{ success: boolean; data: TenantData }>(url);

      if (response.success && response.data) {
        const tenantData = response.data;
        setTenant(tenantData);

        // Guardar en cache
        tenantCache.set(cacheKey, {
          data: tenantData,
          timestamp: Date.now(),
        });
      } else {
        throw new Error("Tenant no encontrado");
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return; // Request cancelado, ignorar
      }

      const errorMessage = err instanceof Error ? err.message : "Error al cargar datos del tenant";
      setError(errorMessage);
      setTenant(null);
    } finally {
      setIsLoading(false);
    }
  }, [slug, cacheMs, includeStats]);

  // Invalidar cache
  const invalidateCache = useCallback(() => {
    if (slug) {
      const cacheKey = `${slug}_${includeStats}`;
      tenantCache.delete(cacheKey);
    }
  }, [slug, includeStats]);

  // Refetch forzando recarga
  const refetch = useCallback(async () => {
    invalidateCache();
    await fetchTenant();
  }, [invalidateCache, fetchTenant]);

  // Auto-fetch al montar o cuando cambia el slug
  useEffect(() => {
    if (autoFetch) {
      fetchTenant();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [autoFetch, fetchTenant]);

  return {
    tenant,
    isLoading,
    error,
    refetch,
    invalidateCache,
    isActive: tenant?.status === "ACTIVE",
    isFromCache,
  };
}

/**
 * Hook simplificado para solo obtener el tenant activo
 */
export function useActiveTenant(slug: string | null | undefined) {
  const { tenant, isLoading, error, isActive } = useTenantData(slug);

  return {
    tenant: isActive ? tenant : null,
    isLoading,
    error: !isActive && tenant ? "Tenant no está activo" : error,
  };
}

/**
 * Utilidad para limpiar todo el cache de tenants
 */
export function clearTenantCache(): void {
  tenantCache.clear();
}

export default useTenantData;

