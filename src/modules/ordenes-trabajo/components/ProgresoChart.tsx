/**
 * Componente de gráfico de progreso
 */

"use client";

import React from "react";

interface ProgresoChartProps {
  progreso: number;
  titulo?: string;
  tamanio?: "sm" | "md" | "lg";
  mostrarPorcentaje?: boolean;
  colorPrimario?: string;
  colorSecundario?: string;
}

export function ProgresoChart({
  progreso,
  titulo,
  tamanio = "md",
  mostrarPorcentaje = true,
  colorPrimario = "#3b82f6",
  colorSecundario = "#e5e7eb",
}: ProgresoChartProps) {
  const tamanios = {
    sm: { width: 80, stroke: 8, fontSize: "text-sm" },
    md: { width: 120, stroke: 10, fontSize: "text-xl" },
    lg: { width: 160, stroke: 12, fontSize: "text-3xl" },
  };

  const config = tamanios[tamanio];
  const radius = (config.width - config.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progreso / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      {titulo && (
        <h4 className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-400">
          {titulo}
        </h4>
      )}
      <div className="relative">
        <svg
          width={config.width}
          height={config.width}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            fill="none"
            stroke={colorSecundario}
            strokeWidth={config.stroke}
          />
          {/* Progress circle */}
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            fill="none"
            stroke={colorPrimario}
            strokeWidth={config.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        {mostrarPorcentaje && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`font-bold ${config.fontSize} text-gray-900 dark:text-white`}>
              {Math.round(progreso)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// Componente de barras de progreso múltiples
interface ProgresoBarrasProps {
  datos: {
    label: string;
    valor: number;
    total: number;
    color?: string;
  }[];
}

export function ProgresoBarras({ datos }: ProgresoBarrasProps) {
  return (
    <div className="space-y-3">
      {datos.map((item, index) => {
        const porcentaje = item.total > 0 ? (item.valor / item.total) * 100 : 0;
        const color = item.color || "#3b82f6";

        return (
          <div key={index}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">{item.label}</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {item.valor} / {item.total}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${porcentaje}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Componente de resumen de estadísticas
interface ResumenEstadisticasProps {
  estadisticas: {
    label: string;
    valor: string | number;
    subvalor?: string;
    icono?: React.ReactNode;
    tendencia?: "up" | "down" | "neutral";
  }[];
}

export function ResumenEstadisticas({ estadisticas }: ResumenEstadisticasProps) {
  const tendenciaColors = {
    up: "text-green-600",
    down: "text-red-600",
    neutral: "text-gray-600",
  };

  const tendenciaIcons = {
    up: "↑",
    down: "↓",
    neutral: "→",
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {estadisticas.map((stat, index) => (
        <div
          key={index}
          className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {stat.label}
            </span>
            {stat.icono && (
              <span className="text-gray-400">{stat.icono}</span>
            )}
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {stat.valor}
            </span>
            {stat.tendencia && (
              <span className={tendenciaColors[stat.tendencia]}>
                {tendenciaIcons[stat.tendencia]}
              </span>
            )}
          </div>
          {stat.subvalor && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {stat.subvalor}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export default ProgresoChart;

