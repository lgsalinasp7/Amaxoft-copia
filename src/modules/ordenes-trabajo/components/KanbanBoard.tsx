/**
 * Componente de tablero Kanban
 */

"use client";

import React from "react";
import type { KanbanColumn, ActividadKanban, EstadoActividad } from "../types";

interface KanbanBoardProps {
  columns: KanbanColumn[];
  isLoading?: boolean;
  onMoveItem?: (
    itemId: string,
    sourceColumn: EstadoActividad,
    destColumn: EstadoActividad,
    newIndex: number
  ) => void;
  onSelectItem?: (item: ActividadKanban) => void;
}

export function KanbanBoard({
  columns,
  isLoading = false,
  onMoveItem,
  onSelectItem,
}: KanbanBoardProps) {
  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="min-w-[280px] animate-pulse rounded-lg bg-gray-200 p-4 dark:bg-gray-700"
          >
            <div className="mb-3 h-6 w-24 rounded bg-gray-300 dark:bg-gray-600" />
            <div className="space-y-2">
              <div className="h-24 rounded bg-gray-300 dark:bg-gray-600" />
              <div className="h-24 rounded bg-gray-300 dark:bg-gray-600" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map((column) => (
        <div
          key={column.id}
          className="min-w-[280px] rounded-lg bg-gray-100 p-4 dark:bg-gray-800"
        >
          {/* Column Header */}
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: column.color }}
              />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {column.title}
              </h3>
            </div>
            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-sm text-gray-700 dark:bg-gray-700 dark:text-gray-300">
              {column.items.length}
            </span>
          </div>

          {/* Items */}
          <div className="space-y-2">
            {column.items.length === 0 ? (
              <div className="rounded-lg border-2 border-dashed border-gray-300 p-4 text-center text-sm text-gray-500 dark:border-gray-600 dark:text-gray-400">
                Sin actividades
              </div>
            ) : (
              column.items.map((item, index) => (
                <div
                  key={item.id}
                  className="cursor-pointer rounded-lg border bg-white p-3 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-900"
                  onClick={() => onSelectItem?.(item)}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("itemId", item.id);
                    e.dataTransfer.setData("sourceColumn", column.id);
                    e.dataTransfer.setData("sourceIndex", index.toString());
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const itemId = e.dataTransfer.getData("itemId");
                    const sourceColumn = e.dataTransfer.getData("sourceColumn") as EstadoActividad;
                    if (itemId && sourceColumn && onMoveItem) {
                      onMoveItem(itemId, sourceColumn, column.id, index);
                    }
                  }}
                >
                  <h4 className="mb-1 font-medium text-gray-900 dark:text-white">
                    {item.nombre}
                  </h4>
                  {item.descripcion && (
                    <p className="mb-2 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                      {item.descripcion}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span className="rounded bg-gray-100 px-1.5 py-0.5 dark:bg-gray-800">
                      {item.ordenTrabajoNombre}
                    </span>
                    {item.asignadoANombre && (
                      <span className="truncate max-w-[100px]">
                        {item.asignadoANombre}
                      </span>
                    )}
                  </div>
                  {item.fechaFinEstimada && (
                    <p className="mt-1 text-xs text-gray-400">
                      Vence: {new Date(item.fechaFinEstimada).toLocaleDateString("es-CO")}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Drop zone at the end */}
          <div
            className="mt-2 min-h-[40px] rounded-lg border-2 border-dashed border-transparent transition-colors"
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add("border-blue-400", "bg-blue-50");
            }}
            onDragLeave={(e) => {
              e.currentTarget.classList.remove("border-blue-400", "bg-blue-50");
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove("border-blue-400", "bg-blue-50");
              const itemId = e.dataTransfer.getData("itemId");
              const sourceColumn = e.dataTransfer.getData("sourceColumn") as EstadoActividad;
              if (itemId && sourceColumn && onMoveItem) {
                onMoveItem(itemId, sourceColumn, column.id, column.items.length);
              }
            }}
          />
        </div>
      ))}
    </div>
  );
}

export default KanbanBoard;

