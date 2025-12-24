/**
 * Hook para gestionar tenants en componentes React
 */

"use client";

import { useState, useCallback } from "react";
import type { Tenant, TenantFilters, CreateTenantDTO, UpdateTenantDTO } from "../types";
import type { PaginatedResponse } from "@/shared/types";

interface UseTenantOptions {
  initialFilters?: TenantFilters;
}

interface UseTenantReturn {
  // Estado
  tenants: Tenant[];
  isLoading: boolean;
  error: Error | null;
  pagination: PaginatedResponse<Tenant>["pagination"] | null;

  // Acciones
  fetchTenants: (filters?: TenantFilters) => Promise<void>;
  createTenant: (data: CreateTenantDTO) => Promise<Tenant>;
  updateTenant: (id: string, data: UpdateTenantDTO) => Promise<Tenant>;
  provisionTenant: (id: string) => Promise<void>;
  suspendTenant: (id: string) => Promise<void>;
  reactivateTenant: (id: string) => Promise<void>;

  // Filtros
  filters: TenantFilters;
  setFilters: (filters: TenantFilters) => void;
}

export function useTenants(options: UseTenantOptions = {}): UseTenantReturn {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [pagination, setPagination] = useState<PaginatedResponse<Tenant>["pagination"] | null>(
    null
  );
  const [filters, setFilters] = useState<TenantFilters>(options.initialFilters || {});

  /**
   * Obtener lista de tenants
   */
  const fetchTenants = useCallback(
    async (customFilters?: TenantFilters) => {
      setIsLoading(true);
      setError(null);

      try {
        const queryFilters = customFilters || filters;
        const params = new URLSearchParams();

        if (queryFilters.status) params.append("status", queryFilters.status);
        if (queryFilters.plan) params.append("plan", queryFilters.plan);
        if (queryFilters.search) params.append("search", queryFilters.search);
        if (queryFilters.page) params.append("page", queryFilters.page.toString());
        if (queryFilters.limit) params.append("limit", queryFilters.limit.toString());

        const response = await fetch(`/api/tenants?${params.toString()}`);

        if (!response.ok) {
          throw new Error("Error al obtener tenants");
        }

        const data: PaginatedResponse<Tenant> = await response.json();
        setTenants(data.data);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Error desconocido"));
      } finally {
        setIsLoading(false);
      }
    },
    [filters]
  );

  /**
   * Crear nuevo tenant
   */
  const createTenant = useCallback(async (data: CreateTenantDTO): Promise<Tenant> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al crear tenant");
      }

      const tenant: Tenant = await response.json();
      setTenants((prev) => [tenant, ...prev]);
      return tenant;
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Error desconocido"));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Actualizar tenant
   */
  const updateTenant = useCallback(async (id: string, data: UpdateTenantDTO): Promise<Tenant> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/tenants/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al actualizar tenant");
      }

      const tenant: Tenant = await response.json();
      setTenants((prev) => prev.map((t) => (t.id === id ? tenant : t)));
      return tenant;
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Error desconocido"));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Aprovisionar tenant
   */
  const provisionTenant = useCallback(
    async (id: string): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/tenants/${id}/provision`, {
          method: "POST",
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Error al aprovisionar tenant");
        }

        // Refrescar lista
        await fetchTenants();
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Error desconocido"));
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchTenants]
  );

  /**
   * Suspender tenant
   */
  const suspendTenant = useCallback(async (id: string): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/tenants/${id}/suspend`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al suspender tenant");
      }

      // Actualizar en la lista local
      setTenants((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: "SUSPENDED" as const } : t))
      );
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Error desconocido"));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Reactivar tenant
   */
  const reactivateTenant = useCallback(async (id: string): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/tenants/${id}/reactivate`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al reactivar tenant");
      }

      // Actualizar en la lista local
      setTenants((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: "ACTIVE" as const } : t))
      );
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Error desconocido"));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    tenants,
    isLoading,
    error,
    pagination,
    fetchTenants,
    createTenant,
    updateTenant,
    provisionTenant,
    suspendTenant,
    reactivateTenant,
    filters,
    setFilters,
  };
}

export default useTenants;
