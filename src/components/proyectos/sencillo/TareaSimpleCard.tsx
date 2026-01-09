"use client";

/**
 * Tarjeta de Tarea Simple (Modo Sencillo)
 * Vista simplificada de una tarea para usuarios sin experiencia
 */

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Clock,
  User,
  Calendar,
  ChevronDown,
  ChevronUp,
  Play,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TareaSimpleCardProps {
  tarea: {
    id: string;
    nombre: string;
    descripcion?: string;
    estado: "PENDIENTE" | "EN_PROGRESO" | "COMPLETADA" | "BLOQUEADA";
    porcentaje: number;
    horasEstimadas?: number;
    horasReales?: number;
    fechaFinEstimada?: string;
    asignadoA?: {
      id: string;
      nombre: string;
    };
  };
  onComplete?: (id: string) => void;
  onStart?: (id: string) => void;
  onUpdateProgress?: (id: string, porcentaje: number) => void;
}

const estadoConfig = {
  PENDIENTE: {
    label: "Pendiente",
    color: "bg-slate-100 text-slate-800",
    icon: Clock,
  },
  EN_PROGRESO: {
    label: "En progreso",
    color: "bg-blue-100 text-blue-800",
    icon: Play,
  },
  COMPLETADA: {
    label: "Completada",
    color: "bg-green-100 text-green-800",
    icon: CheckCircle2,
  },
  BLOQUEADA: {
    label: "Bloqueada",
    color: "bg-red-100 text-red-800",
    icon: AlertCircle,
  },
};

export function TareaSimpleCard({
  tarea,
  onComplete,
  onStart,
  onUpdateProgress,
}: TareaSimpleCardProps) {
  const [expanded, setExpanded] = useState(false);
  const config = estadoConfig[tarea.estado];
  const Icon = config.icon;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
    });
  };

  const isOverdue = () => {
    if (!tarea.fechaFinEstimada || tarea.estado === "COMPLETADA") return false;
    return new Date(tarea.fechaFinEstimada) < new Date();
  };

  return (
    <Card
      className={cn(
        "transition-all",
        tarea.estado === "COMPLETADA" && "opacity-60",
        isOverdue() && "border-red-200"
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Checkbox para completar */}
          <div className="pt-0.5">
            <Checkbox
              checked={tarea.estado === "COMPLETADA"}
              onCheckedChange={(checked) => {
                if (checked) onComplete?.(tarea.id);
              }}
              disabled={tarea.estado === "BLOQUEADA"}
            />
          </div>

          <div className="flex-1 space-y-2">
            {/* Título y estado */}
            <div className="flex items-start justify-between gap-2">
              <h4
                className={cn(
                  "font-medium",
                  tarea.estado === "COMPLETADA" && "line-through text-muted-foreground"
                )}
              >
                {tarea.nombre}
              </h4>
              <Badge className={cn("text-xs shrink-0", config.color)}>
                <Icon className="h-3 w-3 mr-1" />
                {config.label}
              </Badge>
            </div>

            {/* Info rápida */}
            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
              {tarea.asignadoA && (
                <div className="flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  <span>{tarea.asignadoA.nombre}</span>
                </div>
              )}
              {tarea.fechaFinEstimada && (
                <div
                  className={cn(
                    "flex items-center gap-1",
                    isOverdue() && "text-red-600"
                  )}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatDate(tarea.fechaFinEstimada)}</span>
                  {isOverdue() && <span className="text-xs">(atrasada)</span>}
                </div>
              )}
              {tarea.horasEstimadas && (
                <div className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  <span>
                    {tarea.horasReales || 0}/{tarea.horasEstimadas}h
                  </span>
                </div>
              )}
            </div>

            {/* Progreso */}
            {tarea.estado !== "COMPLETADA" && tarea.estado !== "PENDIENTE" && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Progreso</span>
                  <span>{tarea.porcentaje}%</span>
                </div>
                <Progress value={tarea.porcentaje} className="h-1.5" />
              </div>
            )}

            {/* Expandir para ver más */}
            {tarea.descripcion && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? (
                  <>
                    <ChevronUp className="h-3 w-3 mr-1" /> Menos detalles
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3 w-3 mr-1" /> Más detalles
                  </>
                )}
              </Button>
            )}

            {/* Descripción expandida */}
            {expanded && tarea.descripcion && (
              <p className="text-sm text-muted-foreground bg-muted/50 p-2 rounded">
                {tarea.descripcion}
              </p>
            )}

            {/* Acciones rápidas */}
            {tarea.estado === "PENDIENTE" && (
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => onStart?.(tarea.id)}
              >
                <Play className="h-3.5 w-3.5 mr-1" />
                Iniciar tarea
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
