/**
 * Componente de tabla de actividades con filtros y ordenamiento
 */

"use client";

import React, { useState, useMemo } from "react";
import type { Actividad, EstadoActividad, PrioridadActividad } from "../types";

interface TablaActividadesProps {
  actividades: Actividad[];
  isLoading?: boolean;
  onSelect?: (actividad: Actividad) => void;
  onEdit?: (actividad: Actividad) => void;
  onDelete?: (id: string) => void;
  onCambiarEstado?: (id: string, estado: EstadoActividad) => void;
}

type SortField =
  | "nombre"
  | "estado"
  | "prioridad"
  | "fechaInicio"
  | "fechaFinEstimada"
  | "progreso";
type SortDirection = "asc" | "desc";

const estadoLabels: Record<EstadoActividad, string> = {
  PENDIENTE: "Pendiente",
  EN_PROGRESO: "En Progreso",
  PAUSADA: "Pausada",
  COMPLETADA: "Completada",
  CANCELADA: "Cancelada",
  BLOQUEADA: "Bloqueada",
};

const estadoColors: Record<EstadoActividad, string> = {
  PENDIENTE: "bg-yellow-100 text-yellow-800",
  EN_PROGRESO: "bg-blue-100 text-blue-800",
  PAUSADA: "bg-orange-100 text-orange-800",
  COMPLETADA: "bg-green-100 text-green-800",
  CANCELADA: "bg-gray-100 text-gray-800",
  BLOQUEADA: "bg-red-100 text-red-800",
};

const prioridadLabels: Record<PrioridadActividad, string> = {
  BAJA: "Baja",
  MEDIA: "Media",
  ALTA: "Alta",
  CRITICA: "Crítica",
  URGENTE: "Urgente",
};

const prioridadColors: Record<PrioridadActividad, string> = {
  BAJA: "bg-gray-100 text-gray-700",
  MEDIA: "bg-blue-100 text-blue-700",
  ALTA: "bg-orange-100 text-orange-700",
  CRITICA: "bg-red-200 text-red-800",
  URGENTE: "bg-red-100 text-red-700",
};

export function TablaActividades({
  actividades,
  isLoading = false,
  onSelect,
  onEdit,
  onDelete,
  onCambiarEstado,
}: TablaActividadesProps) {
  // Filtros
  const [filtroEstado, setFiltroEstado] = useState<EstadoActividad | "">("");
  const [filtroPrioridad, setFiltroPrioridad] = useState<PrioridadActividad | "">("");
  const [filtroTexto, setFiltroTexto] = useState("");

  // Ordenamiento
  const [sortField, setSortField] = useState<SortField>("fechaInicio");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Filtrar y ordenar actividades
  const actividadesFiltradas = useMemo(() => {
    let result = [...actividades];

    // Aplicar filtros
    if (filtroEstado) {
      result = result.filter((a) => a.estado === filtroEstado);
    }
    if (filtroPrioridad) {
      result = result.filter((a) => a.prioridad === filtroPrioridad);
    }
    if (filtroTexto) {
      const texto = filtroTexto.toLowerCase();
      result = result.filter(
        (a) =>
          a.nombre.toLowerCase().includes(texto) || a.descripcion?.toLowerCase().includes(texto)
      );
    }

    // Aplicar ordenamiento
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "nombre":
          comparison = a.nombre.localeCompare(b.nombre);
          break;
        case "estado":
          comparison = a.estado.localeCompare(b.estado);
          break;
        case "prioridad": {
          const prioridadOrder = ["BAJA", "MEDIA", "ALTA", "CRITICA", "URGENTE"];
          comparison =
            prioridadOrder.indexOf(a.prioridad || "MEDIA") -
            prioridadOrder.indexOf(b.prioridad || "MEDIA");
          break;
        }
        case "fechaInicio":
          comparison =
            (a.fechaInicio ? new Date(a.fechaInicio).getTime() : 0) -
            (b.fechaInicio ? new Date(b.fechaInicio).getTime() : 0);
          break;
        case "fechaFinEstimada":
          comparison =
            (a.fechaFinEstimada ? new Date(a.fechaFinEstimada).getTime() : 0) -
            (b.fechaFinEstimada ? new Date(b.fechaFinEstimada).getTime() : 0);
          break;
        case "progreso":
          comparison = (a.porcentajeAvance ?? a.porcentaje) - (b.porcentajeAvance ?? b.porcentaje);
          break;
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [actividades, filtroEstado, filtroPrioridad, filtroTexto, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => (
    <span className="ml-1 inline-block">
      {sortField === field ? (
        sortDirection === "asc" ? (
          "↑"
        ) : (
          "↓"
        )
      ) : (
        <span className="text-gray-300">↕</span>
      )}
    </span>
  );

  if (isLoading) {
    return (
      <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <div className="animate-pulse space-y-3">
          <div className="h-10 w-full rounded bg-gray-200 dark:bg-gray-700" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 w-full rounded bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white dark:border-gray-700 dark:bg-gray-800">
      {/* Filtros */}
      <div className="border-b p-4 dark:border-gray-700">
        <div className="flex flex-wrap gap-3">
          {/* Búsqueda de texto */}
          <div className="min-w-[200px] flex-1">
            <input
              type="text"
              placeholder="Buscar actividades..."
              value={filtroTexto}
              onChange={(e) => setFiltroTexto(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* Filtro de estado */}
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value as EstadoActividad | "")}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="">Todos los estados</option>
            {Object.entries(estadoLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          {/* Filtro de prioridad */}
          <select
            value={filtroPrioridad}
            onChange={(e) => setFiltroPrioridad(e.target.value as PrioridadActividad | "")}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="">Todas las prioridades</option>
            {Object.entries(prioridadLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th
                className="cursor-pointer px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                onClick={() => handleSort("nombre")}
              >
                Nombre <SortIcon field="nombre" />
              </th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                onClick={() => handleSort("estado")}
              >
                Estado <SortIcon field="estado" />
              </th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                onClick={() => handleSort("prioridad")}
              >
                Prioridad <SortIcon field="prioridad" />
              </th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                onClick={() => handleSort("fechaInicio")}
              >
                Inicio <SortIcon field="fechaInicio" />
              </th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                onClick={() => handleSort("fechaFinEstimada")}
              >
                Fin Est. <SortIcon field="fechaFinEstimada" />
              </th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                onClick={() => handleSort("progreso")}
              >
                Progreso <SortIcon field="progreso" />
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {actividadesFiltradas.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                  No se encontraron actividades
                </td>
              </tr>
            ) : (
              actividadesFiltradas.map((actividad) => (
                <tr
                  key={actividad.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-900"
                  onClick={() => onSelect?.(actividad)}
                >
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {actividad.nombre}
                      </p>
                      {actividad.descripcion && (
                        <p className="truncate text-sm text-gray-500 dark:text-gray-400 max-w-[300px]">
                          {actividad.descripcion}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${estadoColors[actividad.estado]}`}
                    >
                      {estadoLabels[actividad.estado]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded px-2 py-1 text-xs font-medium ${prioridadColors[actividad.prioridad || "MEDIA"]}`}
                    >
                      {prioridadLabels[actividad.prioridad || "MEDIA"]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {actividad.fechaInicio
                      ? new Date(actividad.fechaInicio).toLocaleDateString("es-CO")
                      : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {actividad.fechaFinEstimada
                      ? new Date(actividad.fechaFinEstimada).toLocaleDateString("es-CO")
                      : "-"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 rounded-full bg-gray-200 dark:bg-gray-700">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{
                            width: `${actividad.porcentajeAvance ?? actividad.porcentaje}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {actividad.porcentajeAvance ?? actividad.porcentaje}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      {onCambiarEstado && actividad.estado !== "COMPLETADA" && (
                        <select
                          value=""
                          onChange={(e) => {
                            e.stopPropagation();
                            if (e.target.value) {
                              onCambiarEstado(actividad.id, e.target.value as EstadoActividad);
                            }
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="rounded border px-2 py-1 text-xs dark:border-gray-600 dark:bg-gray-700"
                        >
                          <option value="">Cambiar...</option>
                          {Object.entries(estadoLabels)
                            .filter(([value]) => value !== actividad.estado)
                            .map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                        </select>
                      )}
                      {onEdit && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(actividad);
                          }}
                          className="rounded p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                          title="Editar"
                        >
                          ✏️
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(actividad.id);
                          }}
                          className="rounded p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer con conteo */}
      <div className="border-t px-4 py-2 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
        Mostrando {actividadesFiltradas.length} de {actividades.length} actividades
      </div>
    </div>
  );
}

export default TablaActividades;
