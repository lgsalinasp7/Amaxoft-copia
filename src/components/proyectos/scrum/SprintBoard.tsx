"use client";

/**
 * Sprint Board (Modo Scrum)
 * Tablero Kanban para visualizar el sprint actual
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Plus, Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SprintItem {
  id: string;
  titulo: string;
  descripcion?: string;
  tipo: "USER_STORY" | "BUG" | "TASK" | "TECHNICAL_DEBT";
  estado: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE" | "BLOCKED";
  storyPoints?: number;
  asignadoA?: {
    id: string;
    nombre: string;
    iniciales: string;
  };
  etiquetas?: string[];
  bloqueado?: boolean;
}

interface SprintBoardProps {
  sprint: {
    id: string;
    numero: number;
    nombre: string;
    objetivo?: string;
    fechaFin: string;
    diasRestantes: number;
  };
  items: SprintItem[];
  onMoveItem?: (itemId: string, nuevoEstado: SprintItem["estado"]) => void;
  onViewItem?: (itemId: string) => void;
}

const columnas = [
  { id: "TODO", titulo: "Por Hacer", color: "border-t-slate-400" },
  { id: "IN_PROGRESS", titulo: "En Progreso", color: "border-t-blue-500" },
  { id: "IN_REVIEW", titulo: "En Revisión", color: "border-t-purple-500" },
  { id: "DONE", titulo: "Hecho", color: "border-t-green-500" },
];

const tipoIcons: Record<string, { color: string; label: string }> = {
  USER_STORY: { color: "bg-blue-100 text-blue-800", label: "Historia" },
  BUG: { color: "bg-red-100 text-red-800", label: "Bug" },
  TASK: { color: "bg-slate-100 text-slate-800", label: "Tarea" },
  TECHNICAL_DEBT: { color: "bg-orange-100 text-orange-800", label: "Deuda" },
};

function SprintItemCard({
  item,
  onView,
}: {
  item: SprintItem;
  onView?: () => void;
}) {
  const tipoConfig = tipoIcons[item.tipo] || tipoIcons.TASK;

  return (
    <Card
      className={cn(
        "cursor-pointer hover:shadow-md transition-shadow",
        item.bloqueado && "border-red-300 bg-red-50"
      )}
      onClick={onView}
    >
      <CardContent className="p-3 space-y-2">
        {/* Tipo y Story Points */}
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className={cn("text-xs", tipoConfig.color)}>
            {tipoConfig.label}
          </Badge>
          {item.storyPoints && (
            <Badge variant="outline" className="text-xs font-mono">
              {item.storyPoints} SP
            </Badge>
          )}
        </div>

        {/* Título */}
        <h4 className="font-medium text-sm line-clamp-2">{item.titulo}</h4>

        {/* Bloqueado */}
        {item.bloqueado && (
          <div className="flex items-center gap-1 text-xs text-red-600">
            <AlertTriangle className="h-3 w-3" />
            <span>Bloqueado</span>
          </div>
        )}

        {/* Etiquetas */}
        {item.etiquetas && item.etiquetas.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {item.etiquetas.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="outline" className="text-[10px] px-1 py-0">
                {tag}
              </Badge>
            ))}
            {item.etiquetas.length > 2 && (
              <Badge variant="outline" className="text-[10px] px-1 py-0">
                +{item.etiquetas.length - 2}
              </Badge>
            )}
          </div>
        )}

        {/* Asignado */}
        {item.asignadoA && (
          <div className="flex items-center justify-end">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-[10px] bg-primary/10">
                {item.asignadoA.iniciales}
              </AvatarFallback>
            </Avatar>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function SprintBoard({ sprint, items, onMoveItem, onViewItem }: SprintBoardProps) {
  // Agrupar items por estado
  const itemsPorColumna = columnas.reduce(
    (acc, col) => {
      acc[col.id] = items.filter((item) =>
        item.estado === "BLOCKED" ? item.estado === col.id || col.id === "TODO" : item.estado === col.id
      );
      return acc;
    },
    {} as Record<string, SprintItem[]>
  );

  // Calcular story points por columna
  const spPorColumna = columnas.reduce(
    (acc, col) => {
      acc[col.id] = itemsPorColumna[col.id].reduce((sum, item) => sum + (item.storyPoints || 0), 0);
      return acc;
    },
    {} as Record<string, number>
  );

  const totalSP = items.reduce((sum, item) => sum + (item.storyPoints || 0), 0);
  const spCompletados = spPorColumna["DONE"];

  return (
    <div className="space-y-4">
      {/* Header del Sprint */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 bg-muted/50 p-4 rounded-lg">
        <div>
          <h3 className="font-bold text-lg">{sprint.nombre}</h3>
          {sprint.objetivo && (
            <p className="text-sm text-muted-foreground mt-1">
              <strong>Objetivo:</strong> {sprint.objetivo}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span
              className={cn(
                "font-medium",
                sprint.diasRestantes <= 3 && "text-red-600"
              )}
            >
              {sprint.diasRestantes} días restantes
            </span>
          </div>
          <div className="font-medium">
            {spCompletados} / {totalSP} SP
          </div>
        </div>
      </div>

      {/* Tablero Kanban */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {columnas.map((columna) => (
          <div
            key={columna.id}
            className={cn(
              "bg-muted/30 rounded-lg p-3 border-t-4",
              columna.color
            )}
          >
            {/* Header de columna */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h4 className="font-medium text-sm">{columna.titulo}</h4>
                <Badge variant="secondary" className="text-xs">
                  {itemsPorColumna[columna.id].length}
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground">
                {spPorColumna[columna.id]} SP
              </span>
            </div>

            {/* Items */}
            <div className="space-y-2 min-h-[200px]">
              {itemsPorColumna[columna.id].map((item) => (
                <SprintItemCard
                  key={item.id}
                  item={item}
                  onView={() => onViewItem?.(item.id)}
                />
              ))}

              {itemsPorColumna[columna.id].length === 0 && (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  Sin items
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
