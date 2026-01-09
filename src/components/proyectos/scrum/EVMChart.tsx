"use client";

/**
 * EVM Chart (Modo Scrum)
 * Gráfico de Valor Ganado (Curva S)
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface EVMData {
  actual: {
    fecha: string;
    pv: number;
    ev: number;
    ac: number;
    sv: number;
    cv: number;
    spi: number;
    cpi: number;
    eac: number;
    porcentajeCompletado: number;
  };
  interpretaciones: {
    cronograma: "ADELANTADO" | "A_TIEMPO" | "ATRASADO";
    costo: "BAJO_PRESUPUESTO" | "EN_PRESUPUESTO" | "SOBRE_PRESUPUESTO";
    salud: "EXCELENTE" | "BUENO" | "REGULAR" | "CRITICO";
  };
  proyecto: {
    nombre: string;
    bac: number;
    fechaFinEstimada: string;
  };
  tendencia: {
    spiTendencia: "MEJORANDO" | "ESTABLE" | "EMPEORANDO";
    cpiTendencia: "MEJORANDO" | "ESTABLE" | "EMPEORANDO";
    proyeccionCostoFinal: number;
    proyeccionFechaFin: string;
  };
  recomendaciones: string[];
}

interface EVMChartProps {
  data: EVMData;
}

const saludConfig = {
  EXCELENTE: { color: "bg-green-100 text-green-800", icon: CheckCircle2 },
  BUENO: { color: "bg-blue-100 text-blue-800", icon: TrendingUp },
  REGULAR: { color: "bg-yellow-100 text-yellow-800", icon: Minus },
  CRITICO: { color: "bg-red-100 text-red-800", icon: AlertTriangle },
};

const tendenciaIcon = {
  MEJORANDO: TrendingUp,
  ESTABLE: Minus,
  EMPEORANDO: TrendingDown,
};

function MetricaCard({
  titulo,
  valor,
  descripcion,
  tendencia,
  esPositivo,
}: {
  titulo: string;
  valor: string | number;
  descripcion?: string;
  tendencia?: "MEJORANDO" | "ESTABLE" | "EMPEORANDO";
  esPositivo?: boolean;
}) {
  const TendenciaIcon = tendencia ? tendenciaIcon[tendencia] : null;

  return (
    <div className="bg-muted/50 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{titulo}</span>
        {TendenciaIcon && (
          <TendenciaIcon
            className={cn(
              "h-4 w-4",
              tendencia === "MEJORANDO" && "text-green-600",
              tendencia === "EMPEORANDO" && "text-red-600",
              tendencia === "ESTABLE" && "text-slate-500"
            )}
          />
        )}
      </div>
      <p
        className={cn(
          "text-2xl font-bold mt-1",
          esPositivo === true && "text-green-600",
          esPositivo === false && "text-red-600"
        )}
      >
        {valor}
      </p>
      {descripcion && (
        <p className="text-xs text-muted-foreground mt-1">{descripcion}</p>
      )}
    </div>
  );
}

export function EVMChart({ data }: EVMChartProps) {
  const { actual, interpretaciones, proyecto, tendencia, recomendaciones } = data;
  const SaludIcon = saludConfig[interpretaciones.salud].icon;

  // Formatear moneda
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Indicador de Salud */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Salud del Proyecto</CardTitle>
            <Badge className={cn("text-sm", saludConfig[interpretaciones.salud].color)}>
              <SaludIcon className="h-4 w-4 mr-1" />
              {interpretaciones.salud}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Cronograma</span>
              <p
                className={cn(
                  "font-bold",
                  interpretaciones.cronograma === "ADELANTADO" && "text-green-600",
                  interpretaciones.cronograma === "ATRASADO" && "text-red-600"
                )}
              >
                {interpretaciones.cronograma.replace("_", " ")}
              </p>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Costo</span>
              <p
                className={cn(
                  "font-bold",
                  interpretaciones.costo === "BAJO_PRESUPUESTO" && "text-green-600",
                  interpretaciones.costo === "SOBRE_PRESUPUESTO" && "text-red-600"
                )}
              >
                {interpretaciones.costo.replace(/_/g, " ")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Métricas principales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricaCard
          titulo="SPI (Cronograma)"
          valor={actual.spi.toFixed(2)}
          descripcion={`${actual.spi >= 1 ? "Adelantado" : "Atrasado"} ${Math.abs((actual.spi - 1) * 100).toFixed(0)}%`}
          tendencia={tendencia.spiTendencia}
          esPositivo={actual.spi >= 1}
        />
        <MetricaCard
          titulo="CPI (Costo)"
          valor={actual.cpi.toFixed(2)}
          descripcion={`${actual.cpi >= 1 ? "Bajo" : "Sobre"} presupuesto ${Math.abs((actual.cpi - 1) * 100).toFixed(0)}%`}
          tendencia={tendencia.cpiTendencia}
          esPositivo={actual.cpi >= 1}
        />
        <MetricaCard
          titulo="Varianza Cronograma"
          valor={formatCurrency(actual.sv)}
          descripcion={actual.sv >= 0 ? "Adelantado" : "Atrasado"}
          esPositivo={actual.sv >= 0}
        />
        <MetricaCard
          titulo="Varianza Costo"
          valor={formatCurrency(actual.cv)}
          descripcion={actual.cv >= 0 ? "Ahorro" : "Sobrecosto"}
          esPositivo={actual.cv >= 0}
        />
      </div>

      {/* Valores y Proyecciones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Valores Actuales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Valor Planificado (PV)</span>
              <span className="font-medium">{formatCurrency(actual.pv)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Valor Ganado (EV)</span>
              <span className="font-medium">{formatCurrency(actual.ev)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Costo Real (AC)</span>
              <span className="font-medium">{formatCurrency(actual.ac)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Presupuesto Total (BAC)</span>
              <span className="font-medium">{formatCurrency(proyecto.bac)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Proyecciones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Costo Final Estimado (EAC)</span>
              <span
                className={cn(
                  "font-medium",
                  actual.eac > proyecto.bac && "text-red-600"
                )}
              >
                {formatCurrency(actual.eac)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Diferencia vs Presupuesto</span>
              <span
                className={cn(
                  "font-medium",
                  actual.eac > proyecto.bac ? "text-red-600" : "text-green-600"
                )}
              >
                {formatCurrency(proyecto.bac - actual.eac)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fecha Fin Estimada</span>
              <span className="font-medium">
                {new Date(tendencia.proyeccionFechaFin).toLocaleDateString("es-ES")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">% Completado</span>
              <span className="font-medium">{actual.porcentajeCompletado}%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recomendaciones */}
      {recomendaciones.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Recomendaciones</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {recomendaciones.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
