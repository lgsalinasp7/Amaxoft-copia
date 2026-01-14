"use client";

/**
 * Tarjeta de Proyecto
 * Muestra información resumida de un proyecto
 */

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CalendarDays, Clock, Users, Layers, TrendingUp, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface ProyectoCardProps {
  proyecto: {
    id: string;
    codigo: string;
    nombre: string;
    descripcion?: string;
    metodoGestion: "SENCILLO" | "SCRUM";
    estado?: string;
    prioridad?: string;
    porcentajeAvance?: number;
    fechaInicio?: string;
    fechaFinEstimada?: string;
    clienteNombre?: string;
    sprintsTotal?: number;
    sprintActual?: number;
  };
  onSelect?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const estadoColors: Record<string, string> = {
  PLANIFICACION: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  EN_PROGRESO: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  EN_PAUSA: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  COMPLETADO: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  CANCELADO: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

const prioridadColors: Record<string, string> = {
  BAJA: "bg-slate-100 text-slate-800",
  MEDIA: "bg-blue-100 text-blue-800",
  ALTA: "bg-orange-100 text-orange-800",
  URGENTE: "bg-red-100 text-red-800",
};

export function ProyectoCard({ proyecto, onSelect, onEdit, onDelete }: ProyectoCardProps) {
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Sin definir";
    return new Date(dateStr).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const calcularDiasRestantes = () => {
    if (!proyecto.fechaFinEstimada) return null;
    const hoy = new Date();
    const fin = new Date(proyecto.fechaFinEstimada);
    const dias = Math.ceil((fin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
    return dias;
  };

  const diasRestantes = calcularDiasRestantes();

  return (
    <Card
      className="hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => onSelect?.(proyecto.id)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs font-mono">
                {proyecto.codigo}
              </Badge>
              <Badge
                variant="secondary"
                className={`text-xs ${proyecto.metodoGestion === "SCRUM" ? "bg-purple-100 text-purple-800" : "bg-emerald-100 text-emerald-800"}`}
              >
                {proyecto.metodoGestion === "SCRUM" ? "Scrum" : "Sencillo"}
              </Badge>
            </div>
            <CardTitle className="text-lg">{proyecto.nombre}</CardTitle>
            {proyecto.clienteNombre && (
              <CardDescription className="text-sm">
                Cliente: {proyecto.clienteNombre}
              </CardDescription>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit?.(proyecto.id);
                }}
              >
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-red-600"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.(proyecto.id);
                }}
              >
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Descripción */}
        {proyecto.descripcion && (
          <p className="text-sm text-muted-foreground line-clamp-2">{proyecto.descripcion}</p>
        )}

        {/* Estado y Prioridad */}
        <div className="flex gap-2">
          <Badge className={estadoColors[proyecto.estado || "PLANIFICACION"] || "bg-gray-100"}>
            {(proyecto.estado || "PLANIFICACION").replace("_", " ")}
          </Badge>
          <Badge
            variant="outline"
            className={prioridadColors[proyecto.prioridad || "MEDIA"]}
          >
            {proyecto.prioridad || "MEDIA"}
          </Badge>
        </div>

        {/* Progreso */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progreso</span>
            <span className="font-medium">{proyecto.porcentajeAvance || 0}%</span>
          </div>
          <Progress value={proyecto.porcentajeAvance || 0} className="h-2" />
        </div>

        {/* Info adicional */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="h-4 w-4" />
            <span>{formatDate(proyecto.fechaInicio)}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            {diasRestantes !== null ? (
              <span className={diasRestantes < 0 ? "text-red-600" : ""}>
                {diasRestantes < 0
                  ? `${Math.abs(diasRestantes)}d atrasado`
                  : `${diasRestantes}d restantes`}
              </span>
            ) : (
              <span>Sin fecha</span>
            )}
          </div>
          {proyecto.metodoGestion === "SCRUM" && proyecto.sprintsTotal !== undefined && (
            <div className="flex items-center gap-2 text-muted-foreground col-span-2">
              <Layers className="h-4 w-4" />
              <span>
                Sprint {proyecto.sprintActual || 0} de {proyecto.sprintsTotal}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
