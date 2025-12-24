/**
 * Componente de lista de actividades
 */

"use client";

import React from "react";
import type { Actividad, EstadoActividad } from "../types";

interface ActividadListProps {
  actividades: Actividad[];
  isLoading?: boolean;
  onSelect?: (actividad: Actividad) => void;
  onCambiarEstado?: (id: string, estado: EstadoActividad) => void;
}

const estadoColors: Record<EstadoActividad, string> = {
  PENDIENTE: "border-l-yellow-500",
  EN_PROGRESO: "border-l-blue-500",
  PAUSADA: "border-l-orange-500",
  COMPLETADA: "border-l-green-500",
  CANCELADA: "border-l-gray-500",
};

const estadoLabels: Record<EstadoActividad, string> = {
  PENDIENTE: "Pendiente",
  EN_PROGRESO: "En Progreso",
  PAUSADA: "Pausada",
  COMPLETADA: "Completada",
  CANCELADA: "Cancelada",
};

export function ActividadList({
  actividades,
  isLoading = false,
  onSelect,
  onCambiarEstado,
}: ActividadListProps) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded bg-gray-200 dark:bg-gray-700"
          />
        ))}
      </div>
    );
  }

  if (actividades.length === 0) {
    return (
      <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center dark:border-gray-600">
        <p className="text-gray-500 dark:text-gray-400">
          No hay actividades en esta orden de trabajo
        </p>
      </div>
    );
  }

  // Agrupar por estado
  const actividadesPorEstado = actividades.reduce(
    (acc, act) => {
      if (!acc[act.estado]) acc[act.estado] = [];
      acc[act.estado].push(act);
      return acc;
    },
    {} as Record<EstadoActividad, Actividad[]>
  );

  return (
    <div className="space-y-4">
      {(["EN_PROGRESO", "PENDIENTE", "PAUSADA", "COMPLETADA", "CANCELADA"] as EstadoActividad[]).map(
        (estado) => {
          const acts = actividadesPorEstado[estado];
          if (!acts?.length) return null;

          return (
            <div key={estado}>
              <h4 className="mb-2 text-sm font-semibold text-gray-600 dark:text-gray-400">
                {estadoLabels[estado]} ({acts.length})
              </h4>
              <div className="space-y-2">
                {acts.map((actividad) => (
                  <div
                    key={actividad.id}
                    className={`rounded-lg border border-l-4 bg-white p-3 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800 ${estadoColors[actividad.estado]}`}
                    onClick={() => onSelect?.(actividad)}
                    role={onSelect ? "button" : undefined}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h5 className="font-medium text-gray-900 dark:text-white">
                          {actividad.nombre}
                        </h5>
                        {actividad.descripcion && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">
                            {actividad.descripcion}
                          </p>
                        )}
                      </div>
                      <div className="ml-4 flex items-center gap-3">
                        {/* Progreso */}
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">
                            {actividad.porcentajeAvance}%
                          </div>
                          <div className="h-1.5 w-16 rounded-full bg-gray-200 dark:bg-gray-700">
                            <div
                              className="h-full rounded-full bg-blue-600"
                              style={{ width: `${actividad.porcentajeAvance}%` }}
                            />
                          </div>
                        </div>

                        {/* Cambiar estado */}
                        {onCambiarEstado && actividad.estado !== "COMPLETADA" && (
                          <select
                            value={actividad.estado}
                            onChange={(e) => {
                              e.stopPropagation();
                              onCambiarEstado(actividad.id, e.target.value as EstadoActividad);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          >
                            {Object.entries(estadoLabels).map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>

                    {/* Fechas y asignado */}
                    <div className="mt-2 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                      {actividad.fechaInicio && (
                        <span>
                          Inicio: {new Date(actividad.fechaInicio).toLocaleDateString("es-CO")}
                        </span>
                      )}
                      {actividad.fechaFinEstimada && (
                        <span>
                          Fin: {new Date(actividad.fechaFinEstimada).toLocaleDateString("es-CO")}
                        </span>
                      )}
                      {actividad.asignadoANombre && (
                        <span className="rounded bg-gray-100 px-1.5 py-0.5 dark:bg-gray-700">
                          {actividad.asignadoANombre}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }
      )}
    </div>
  );
}

export default ActividadList;

