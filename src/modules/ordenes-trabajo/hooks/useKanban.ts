/**
 * Hook para gestionar el tablero Kanban
 */

"use client";

import { useState, useCallback } from "react";
import type { KanbanColumn, ActividadKanban, EstadoActividad } from "../types";

interface UseKanbanReturn {
  columns: KanbanColumn[];
  isLoading: boolean;
  error: Error | null;

  // Acciones
  fetchKanbanData: (ordenTrabajoId?: string) => Promise<void>;
  moveItem: (
    itemId: string,
    sourceColumn: EstadoActividad,
    destColumn: EstadoActividad,
    newIndex: number
  ) => Promise<void>;
}

export function useKanban(tenantSlug?: string): UseKanbanReturn {
  const [columns, setColumns] = useState<KanbanColumn[]>([
    { id: "PENDIENTE", title: "Pendientes", items: [], color: "#eab308" },
    { id: "EN_PROGRESO", title: "En Progreso", items: [], color: "#3b82f6" },
    { id: "COMPLETADA", title: "Completadas", items: [], color: "#22c55e" },
    { id: "BLOQUEADA", title: "Bloqueadas", items: [], color: "#ef4444" },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const baseUrl = tenantSlug
    ? `/api/tenant/${tenantSlug}/actividades/kanban`
    : "/api/actividades/kanban";

  /**
   * Obtener datos del Kanban
   */
  const fetchKanbanData = useCallback(
    async (ordenTrabajoId?: string) => {
      setIsLoading(true);
      setError(null);

      try {
        const url = ordenTrabajoId ? `${baseUrl}?ordenTrabajoId=${ordenTrabajoId}` : baseUrl;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Error al obtener datos del Kanban");
        }

        const data: KanbanColumn[] = await response.json();
        setColumns(data);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Error desconocido"));
      } finally {
        setIsLoading(false);
      }
    },
    [baseUrl]
  );

  /**
   * Mover item entre columnas
   */
  const moveItem = useCallback(
    async (
      itemId: string,
      sourceColumn: EstadoActividad,
      destColumn: EstadoActividad,
      newIndex: number
    ): Promise<void> => {
      // Actualizar optimistamente
      setColumns((prev) => {
        const newColumns = [...prev];

        // Encontrar columnas
        const srcCol = newColumns.find((c) => c.id === sourceColumn);
        const dstCol = newColumns.find((c) => c.id === destColumn);

        if (!srcCol || !dstCol) return prev;

        // Encontrar y remover item de la columna origen
        const itemIndex = srcCol.items.findIndex((i) => i.id === itemId);
        if (itemIndex === -1) return prev;

        const [item] = srcCol.items.splice(itemIndex, 1);

        // Actualizar estado del item
        const updatedItem: ActividadKanban = {
          ...item,
          estado: destColumn,
        };

        // Insertar en la columna destino
        dstCol.items.splice(newIndex, 0, updatedItem);

        return newColumns;
      });

      // Persistir en el servidor
      try {
        const actividadesUrl = tenantSlug
          ? `/api/tenant/${tenantSlug}/actividades/${itemId}/estado`
          : `/api/actividades/${itemId}/estado`;

        const response = await fetch(actividadesUrl, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: destColumn }),
        });

        if (!response.ok) {
          // Revertir si falla
          await fetchKanbanData();
          throw new Error("Error al mover actividad");
        }
      } catch (err) {
        // Revertir en caso de error
        await fetchKanbanData();
        throw err;
      }
    },
    [fetchKanbanData, tenantSlug]
  );

  return {
    columns,
    isLoading,
    error,
    fetchKanbanData,
    moveItem,
  };
}

export default useKanban;
