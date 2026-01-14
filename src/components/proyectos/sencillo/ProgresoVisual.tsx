"use client";

/**
 * Progreso Visual (Modo Sencillo)
 * Visualización amigable del progreso del proyecto
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, Clock, AlertTriangle } from "lucide-react";

interface ProgresoVisualProps {
  estadisticas: {
    total: number;
    completadas: number;
    enProgreso: number;
    pendientes: number;
    atrasadas?: number;
  };
  porcentajeGeneral: number;
  diasRestantes: number;
}

export function ProgresoVisual({
  estadisticas,
  porcentajeGeneral,
  diasRestantes,
}: ProgresoVisualProps) {
  const { total, completadas, enProgreso, pendientes, atrasadas = 0 } = estadisticas;

  // Determinar mensaje de estado
  const getMensajeEstado = () => {
    if (porcentajeGeneral >= 100) {
      return { mensaje: "¡Proyecto completado!", color: "text-green-600" };
    }
    if (atrasadas > 0) {
      return {
        mensaje: `Hay ${atrasadas} tarea${atrasadas > 1 ? "s" : ""} atrasada${atrasadas > 1 ? "s" : ""}`,
        color: "text-red-600",
      };
    }
    if (diasRestantes < 7 && porcentajeGeneral < 80) {
      return { mensaje: "Quedan pocos días, ¡acelera!", color: "text-orange-600" };
    }
    if (porcentajeGeneral >= 75) {
      return { mensaje: "¡Vas muy bien! Ya casi terminas", color: "text-green-600" };
    }
    if (porcentajeGeneral >= 50) {
      return { mensaje: "Buen avance, sigue así", color: "text-blue-600" };
    }
    return { mensaje: "Proyecto en progreso", color: "text-slate-600" };
  };

  const estado = getMensajeEstado();

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center justify-between">
          <span>Progreso del Proyecto</span>
          <span className="text-3xl font-bold text-primary">{porcentajeGeneral}%</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Barra de progreso principal */}
        <div className="space-y-2">
          <Progress value={porcentajeGeneral} className="h-4" />
          <p className={`text-sm font-medium ${estado.color}`}>{estado.mensaje}</p>
        </div>

        {/* Resumen de tareas */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-muted rounded-lg">
            <div className="flex justify-center mb-2">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-green-600">{completadas}</p>
            <p className="text-xs text-muted-foreground">Completadas</p>
          </div>

          <div className="text-center p-3 bg-muted rounded-lg">
            <div className="flex justify-center mb-2">
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-blue-600">{enProgreso}</p>
            <p className="text-xs text-muted-foreground">En progreso</p>
          </div>

          <div className="text-center p-3 bg-muted rounded-lg">
            <div className="flex justify-center mb-2">
              <Circle className="h-8 w-8 text-slate-400" />
            </div>
            <p className="text-2xl font-bold text-slate-600">{pendientes}</p>
            <p className="text-xs text-muted-foreground">Pendientes</p>
          </div>

          <div className="text-center p-3 bg-muted rounded-lg">
            <div className="flex justify-center mb-2">
              <AlertTriangle
                className={`h-8 w-8 ${atrasadas > 0 ? "text-red-500" : "text-slate-300"}`}
              />
            </div>
            <p
              className={`text-2xl font-bold ${atrasadas > 0 ? "text-red-600" : "text-slate-400"}`}
            >
              {atrasadas}
            </p>
            <p className="text-xs text-muted-foreground">Atrasadas</p>
          </div>
        </div>

        {/* Visualización de tareas como puntos */}
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Vista rápida ({total} tareas)</p>
          <div className="flex flex-wrap gap-1">
            {Array.from({ length: total }).map((_, i) => {
              let color = "bg-slate-200"; // Pendiente
              if (i < completadas) {
                color = "bg-green-500";
              } else if (i < completadas + enProgreso) {
                color = "bg-blue-500";
              } else if (i >= total - atrasadas && atrasadas > 0) {
                color = "bg-red-500";
              }
              return (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full ${color}`}
                  title={
                    i < completadas
                      ? "Completada"
                      : i < completadas + enProgreso
                        ? "En progreso"
                        : i >= total - atrasadas
                          ? "Atrasada"
                          : "Pendiente"
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Días restantes */}
        <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
          <span className="text-sm">Días restantes</span>
          <span
            className={`text-xl font-bold ${
              diasRestantes < 7
                ? "text-red-600"
                : diasRestantes < 14
                  ? "text-orange-600"
                  : "text-primary"
            }`}
          >
            {diasRestantes > 0
              ? diasRestantes
              : diasRestantes === 0
                ? "¡Hoy!"
                : `${Math.abs(diasRestantes)} días tarde`}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
