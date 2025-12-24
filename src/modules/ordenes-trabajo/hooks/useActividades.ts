/**
 * Hook para gestionar actividades de una orden
 */

"use client";

import { useState, useCallback } from "react";
import type { Actividad, CreateActividadDTO, UpdateActividadDTO, EstadoActividad } from "../types";

interface UseActividadesReturn {
  actividades: Actividad[];
  isLoading: boolean;
  error: Error | null;

  // Acciones
  fetchActividades: (ordenTrabajoId: string) => Promise<void>;
  crearActividad: (data: CreateActividadDTO) => Promise<Actividad>;
  actualizarActividad: (id: string, data: UpdateActividadDTO) => Promise<Actividad>;
  cambiarEstado: (id: string, estado: EstadoActividad, porcentaje?: number) => Promise<void>;
  eliminarActividad: (id: string) => Promise<void>;
  reordenarActividades: (ordenTrabajoId: string, idsEnOrden: string[]) => Promise<void>;
}

export function useActividades(tenantSlug?: string): UseActividadesReturn {
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const baseUrl = tenantSlug ? `/api/tenant/${tenantSlug}/actividades` : "/api/actividades";

  /**
   * Obtener actividades de una orden
   */
  const fetchActividades = useCallback(
    async (ordenTrabajoId: string) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`${baseUrl}?ordenTrabajoId=${ordenTrabajoId}`);

        if (!response.ok) {
          throw new Error("Error al obtener actividades");
        }

        const data = await response.json();
        setActividades(data);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Error desconocido"));
      } finally {
        setIsLoading(false);
      }
    },
    [baseUrl]
  );

  /**
   * Crear nueva actividad
   */
  const crearActividad = useCallback(
    async (data: CreateActividadDTO): Promise<Actividad> => {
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
          throw new Error(errorData.error || "Error al crear actividad");
        }

        const actividad: Actividad = await response.json();
        setActividades((prev) => [...prev, actividad].sort((a, b) => a.orden - b.orden));
        return actividad;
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
   * Actualizar actividad
   */
  const actualizarActividad = useCallback(
    async (id: string, data: UpdateActividadDTO): Promise<Actividad> => {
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
          throw new Error(errorData.error || "Error al actualizar actividad");
        }

        const actividad: Actividad = await response.json();
        setActividades((prev) => prev.map((a) => (a.id === id ? actividad : a)));
        return actividad;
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
   * Cambiar estado de actividad
   */
  const cambiarEstado = useCallback(
    async (id: string, estado: EstadoActividad, porcentaje?: number): Promise<void> => {
      const response = await fetch(`${baseUrl}/${id}/estado`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado, porcentaje }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al cambiar estado");
      }

      const actividadActualizada: Actividad = await response.json();
      setActividades((prev) => prev.map((a) => (a.id === id ? actividadActualizada : a)));
    },
    [baseUrl]
  );

  /**
   * Eliminar actividad
   */
  const eliminarActividad = useCallback(
    async (id: string): Promise<void> => {
      const response = await fetch(`${baseUrl}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al eliminar actividad");
      }

      setActividades((prev) => prev.filter((a) => a.id !== id));
    },
    [baseUrl]
  );

  /**
   * Reordenar actividades
   */
  const reordenarActividades = useCallback(
    async (ordenTrabajoId: string, idsEnOrden: string[]): Promise<void> => {
      const response = await fetch(`${baseUrl}/reordenar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ordenTrabajoId, idsEnOrden }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al reordenar actividades");
      }

      // Actualizar orden local
      setActividades((prev) =>
        idsEnOrden
          .map((id, index) => {
            const actividad = prev.find((a) => a.id === id);
            return actividad ? { ...actividad, orden: index } : null;
          })
          .filter((a): a is Actividad => a !== null)
      );
    },
    [baseUrl]
  );

  return {
    actividades,
    isLoading,
    error,
    fetchActividades,
    crearActividad,
    actualizarActividad,
    cambiarEstado,
    eliminarActividad,
    reordenarActividades,
  };
}

export default useActividades;
