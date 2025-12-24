/**
 * Hook para gestionar órdenes de trabajo
 */

"use client";

import { useState, useCallback } from "react";
import type { OrdenTrabajo, OrdenFilters, CreateOrdenDTO, UpdateOrdenDTO } from "../types";
import type { PaginatedResponse } from "@/shared/types";

interface UseOrdenesReturn {
  ordenes: OrdenTrabajo[];
  isLoading: boolean;
  error: Error | null;
  pagination: PaginatedResponse<OrdenTrabajo>["pagination"] | null;

  // Acciones
  fetchOrdenes: (filters?: OrdenFilters) => Promise<void>;
  crearOrden: (data: CreateOrdenDTO) => Promise<OrdenTrabajo>;
  actualizarOrden: (id: string, data: UpdateOrdenDTO) => Promise<OrdenTrabajo>;
  iniciarOrden: (id: string) => Promise<void>;
  pausarOrden: (id: string) => Promise<void>;
  completarOrden: (id: string) => Promise<void>;
  cancelarOrden: (id: string) => Promise<void>;

  // Filtros
  filters: OrdenFilters;
  setFilters: (filters: OrdenFilters) => void;
}

export function useOrdenes(tenantSlug?: string): UseOrdenesReturn {
  const [ordenes, setOrdenes] = useState<OrdenTrabajo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [pagination, setPagination] = useState<
    PaginatedResponse<OrdenTrabajo>["pagination"] | null
  >(null);
  const [filters, setFilters] = useState<OrdenFilters>({});

  const baseUrl = tenantSlug ? `/api/tenant/${tenantSlug}/ordenes` : "/api/ordenes";

  /**
   * Obtener lista de órdenes
   */
  const fetchOrdenes = useCallback(
    async (customFilters?: OrdenFilters) => {
      setIsLoading(true);
      setError(null);

      try {
        const queryFilters = customFilters || filters;
        const params = new URLSearchParams();

        if (queryFilters.estado) params.append("estado", queryFilters.estado);
        if (queryFilters.prioridad) params.append("prioridad", queryFilters.prioridad);
        if (queryFilters.responsableId) params.append("responsableId", queryFilters.responsableId);
        if (queryFilters.search) params.append("search", queryFilters.search);
        if (queryFilters.page) params.append("page", queryFilters.page.toString());
        if (queryFilters.limit) params.append("limit", queryFilters.limit.toString());

        const response = await fetch(`${baseUrl}?${params.toString()}`);

        if (!response.ok) {
          throw new Error("Error al obtener órdenes de trabajo");
        }

        const data: PaginatedResponse<OrdenTrabajo> = await response.json();
        setOrdenes(data.data);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Error desconocido"));
      } finally {
        setIsLoading(false);
      }
    },
    [baseUrl, filters]
  );

  /**
   * Crear nueva orden
   */
  const crearOrden = useCallback(
    async (data: CreateOrdenDTO): Promise<OrdenTrabajo> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(baseUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Error al crear orden");
        }

        const orden: OrdenTrabajo = await response.json();
        setOrdenes((prev) => [orden, ...prev]);
        return orden;
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Error desconocido"));
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [baseUrl]
  );

  /**
   * Actualizar orden
   */
  const actualizarOrden = useCallback(
    async (id: string, data: UpdateOrdenDTO): Promise<OrdenTrabajo> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`${baseUrl}/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Error al actualizar orden");
        }

        const orden: OrdenTrabajo = await response.json();
        setOrdenes((prev) => prev.map((o) => (o.id === id ? orden : o)));
        return orden;
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Error desconocido"));
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [baseUrl]
  );

  /**
   * Iniciar orden
   */
  const iniciarOrden = useCallback(
    async (id: string): Promise<void> => {
      const response = await fetch(`${baseUrl}/${id}/iniciar`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al iniciar orden");
      }

      setOrdenes((prev) =>
        prev.map((o) => (o.id === id ? { ...o, estado: "EN_PROGRESO" as const } : o))
      );
    },
    [baseUrl]
  );

  /**
   * Pausar orden
   */
  const pausarOrden = useCallback(
    async (id: string): Promise<void> => {
      const response = await fetch(`${baseUrl}/${id}/pausar`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al pausar orden");
      }

      setOrdenes((prev) =>
        prev.map((o) => (o.id === id ? { ...o, estado: "PAUSADA" as const } : o))
      );
    },
    [baseUrl]
  );

  /**
   * Completar orden
   */
  const completarOrden = useCallback(
    async (id: string): Promise<void> => {
      const response = await fetch(`${baseUrl}/${id}/completar`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al completar orden");
      }

      setOrdenes((prev) =>
        prev.map((o) =>
          o.id === id ? { ...o, estado: "COMPLETADA" as const, porcentajeAvance: 100 } : o
        )
      );
    },
    [baseUrl]
  );

  /**
   * Cancelar orden
   */
  const cancelarOrden = useCallback(
    async (id: string): Promise<void> => {
      const response = await fetch(`${baseUrl}/${id}/cancelar`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al cancelar orden");
      }

      setOrdenes((prev) =>
        prev.map((o) => (o.id === id ? { ...o, estado: "CANCELADA" as const } : o))
      );
    },
    [baseUrl]
  );

  return {
    ordenes,
    isLoading,
    error,
    pagination,
    fetchOrdenes,
    crearOrden,
    actualizarOrden,
    iniciarOrden,
    pausarOrden,
    completarOrden,
    cancelarOrden,
    filters,
    setFilters,
  };
}

export default useOrdenes;
