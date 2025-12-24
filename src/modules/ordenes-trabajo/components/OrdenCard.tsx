/**
 * Componente de tarjeta de orden de trabajo
 */

"use client";

import React from "react";
import type { OrdenTrabajo } from "../types";

interface OrdenCardProps {
  orden: OrdenTrabajo;
  onClick?: () => void;
  onIniciar?: () => void;
  onCompletar?: () => void;
}

const estadoColors: Record<string, { bg: string; text: string }> = {
  PENDIENTE: { bg: "bg-yellow-100", text: "text-yellow-800" },
  EN_PROGRESO: { bg: "bg-blue-100", text: "text-blue-800" },
  PAUSADA: { bg: "bg-orange-100", text: "text-orange-800" },
  COMPLETADA: { bg: "bg-green-100", text: "text-green-800" },
  CANCELADA: { bg: "bg-gray-100", text: "text-gray-800" },
};

const estadoLabels: Record<string, string> = {
  PENDIENTE: "Pendiente",
  EN_PROGRESO: "En Progreso",
  PAUSADA: "Pausada",
  COMPLETADA: "Completada",
  CANCELADA: "Cancelada",
};

const prioridadColors: Record<string, string> = {
  BAJA: "bg-gray-200 text-gray-700",
  MEDIA: "bg-blue-200 text-blue-700",
  ALTA: "bg-orange-200 text-orange-700",
  URGENTE: "bg-red-200 text-red-700",
};

export function OrdenCard({
  orden,
  onClick,
  onIniciar,
  onCompletar,
}: OrdenCardProps) {
  const estadoStyle = estadoColors[orden.estado] || estadoColors.PENDIENTE;

  return (
    <div
      className="rounded-lg border bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div>
          <p className="text-sm font-mono text-gray-500 dark:text-gray-400">
            {orden.numero}
          </p>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {orden.nombre}
          </h3>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span
            className={`rounded-full px-2 py-1 text-xs font-medium ${estadoStyle.bg} ${estadoStyle.text}`}
          >
            {estadoLabels[orden.estado]}
          </span>
          <span
            className={`rounded px-1.5 py-0.5 text-xs ${prioridadColors[orden.prioridad]}`}
          >
            {orden.prioridad}
          </span>
        </div>
      </div>

      {/* Progreso */}
      <div className="mb-3">
        <div className="mb-1 flex justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">Progreso</span>
          <span className="font-medium">{orden.porcentajeAvance}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${orden.porcentajeAvance}%` }}
          />
        </div>
      </div>

      {/* Fechas */}
      <div className="mb-3 grid grid-cols-2 gap-2 text-sm">
        <div>
          <p className="text-gray-500 dark:text-gray-400">Inicio</p>
          <p className="font-medium">
            {new Date(orden.fechaInicio).toLocaleDateString("es-CO")}
          </p>
        </div>
        <div>
          <p className="text-gray-500 dark:text-gray-400">Fin Estimado</p>
          <p className="font-medium">
            {new Date(orden.fechaFinEstimada).toLocaleDateString("es-CO")}
          </p>
        </div>
      </div>

      {/* Cliente/Proyecto */}
      {(orden.clienteNombre || orden.proyectoNombre) && (
        <div className="mb-3 text-sm text-gray-600 dark:text-gray-300">
          {orden.clienteNombre && <p>Cliente: {orden.clienteNombre}</p>}
          {orden.proyectoNombre && <p>Proyecto: {orden.proyectoNombre}</p>}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {onIniciar && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onIniciar();
            }}
            className="flex-1 rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
          >
            Iniciar
          </button>
        )}
        {onCompletar && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCompletar();
            }}
            className="flex-1 rounded bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700"
          >
            Completar
          </button>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
          className="rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          Ver detalle
        </button>
      </div>
    </div>
  );
}

export default OrdenCard;

