/**
 * Componente de lista de órdenes de trabajo
 */

"use client";

import React from "react";
import type { OrdenTrabajo } from "../types";
import { OrdenCard } from "./OrdenCard";

interface OrdenListProps {
  ordenes: OrdenTrabajo[];
  isLoading?: boolean;
  onSelect?: (orden: OrdenTrabajo) => void;
  onIniciar?: (orden: OrdenTrabajo) => void;
  onCompletar?: (orden: OrdenTrabajo) => void;
}

export function OrdenList({
  ordenes,
  isLoading = false,
  onSelect,
  onIniciar,
  onCompletar,
}: OrdenListProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-48 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700"
          />
        ))}
      </div>
    );
  }

  if (ordenes.length === 0) {
    return (
      <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center dark:border-gray-600">
        <p className="text-gray-500 dark:text-gray-400">
          No hay órdenes de trabajo
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {ordenes.map((orden) => (
        <OrdenCard
          key={orden.id}
          orden={orden}
          onClick={() => onSelect?.(orden)}
          onIniciar={orden.estado === "PENDIENTE" ? () => onIniciar?.(orden) : undefined}
          onCompletar={orden.estado === "EN_PROGRESO" ? () => onCompletar?.(orden) : undefined}
        />
      ))}
    </div>
  );
}

export default OrdenList;

