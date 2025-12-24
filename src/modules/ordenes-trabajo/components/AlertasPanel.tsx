"use client";

/**
 * Panel de Alertas para el Dashboard de Tenant
 *
 * Muestra alertas activas con:
 * - Código de colores por severidad
 * - Filtros por tipo
 * - Acciones rápidas
 */

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Clock,
  DollarSign,
  Lock,
  Bell,
  ChevronRight,
  XCircle,
  AlertCircle,
  Info,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Alerta } from "../services/alertas.service";

interface AlertasPanelProps {
  alertas: Alerta[];
  tenantSlug: string;
  compacto?: boolean;
  maxAlertas?: number;
  onRefresh?: () => void;
}

const severidadConfig = {
  CRITICA: {
    icon: XCircle,
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    badge: "bg-red-100 text-red-700",
  },
  ALTA: {
    icon: AlertTriangle,
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200",
    badge: "bg-orange-100 text-orange-700",
  },
  MEDIA: {
    icon: AlertCircle,
    color: "text-yellow-600",
    bg: "bg-yellow-50",
    border: "border-yellow-200",
    badge: "bg-yellow-100 text-yellow-700",
  },
  BAJA: {
    icon: Info,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    badge: "bg-blue-100 text-blue-700",
  },
};

const tipoConfig = {
  RETRASO: { icon: Clock, label: "Retraso", color: "text-red-500" },
  VENCIMIENTO: { icon: AlertTriangle, label: "Vencimiento", color: "text-orange-500" },
  BLOQUEADA: { icon: Lock, label: "Bloqueada", color: "text-yellow-500" },
  SOBRE_PRESUPUESTO: { icon: DollarSign, label: "Presupuesto", color: "text-purple-500" },
};

export function AlertasPanel({
  alertas,
  tenantSlug,
  compacto = false,
  maxAlertas,
  onRefresh,
}: AlertasPanelProps) {
  const router = useRouter();
  const [filtroTipo, setFiltroTipo] = useState<string>("all");
  const [filtroSeveridad, setFiltroSeveridad] = useState<string>("all");

  // Filtrar alertas
  const alertasFiltradas = alertas.filter((a) => {
    const matchTipo = filtroTipo === "all" || a.tipo === filtroTipo;
    const matchSeveridad = filtroSeveridad === "all" || a.severidad === filtroSeveridad;
    return matchTipo && matchSeveridad;
  });

  // Limitar si es necesario
  const alertasVisibles = maxAlertas
    ? alertasFiltradas.slice(0, maxAlertas)
    : alertasFiltradas;

  // Calcular resumen
  const resumen = {
    total: alertas.length,
    criticas: alertas.filter((a) => a.severidad === "CRITICA").length,
    altas: alertas.filter((a) => a.severidad === "ALTA").length,
    medias: alertas.filter((a) => a.severidad === "MEDIA").length,
    bajas: alertas.filter((a) => a.severidad === "BAJA").length,
  };

  const handleVerOrden = (ordenId: string) => {
    router.push(`/tenant/${tenantSlug}/ordenes/${ordenId}`);
  };

  if (compacto) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="h-5 w-5" />
              Alertas
              {resumen.total > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {resumen.total}
                </Badge>
              )}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {alertasVisibles.length === 0 ? (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span className="text-sm">Sin alertas activas</span>
            </div>
          ) : (
            <>
              {alertasVisibles.map((alerta) => {
                const config = severidadConfig[alerta.severidad];
                const tipo = tipoConfig[alerta.tipo];
                const Icon = config.icon;

                return (
                  <div
                    key={alerta.id}
                    className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors hover:bg-gray-50 ${config.border} ${config.bg}`}
                    onClick={() => handleVerOrden(alerta.ordenTrabajoId)}
                  >
                    <Icon className={`h-5 w-5 flex-shrink-0 ${config.color}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{alerta.titulo}</p>
                      <p className="text-xs text-gray-500">{alerta.ordenNumero}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </div>
                );
              })}
              {alertas.length > (maxAlertas || 0) && (
                <Button
                  variant="ghost"
                  className="w-full text-sm"
                  onClick={() => router.push(`/tenant/${tenantSlug}/alertas`)}
                >
                  Ver todas ({alertas.length})
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Resumen de alertas */}
      <div className="grid grid-cols-5 gap-3">
        <Card className="p-3 text-center">
          <p className="text-2xl font-bold">{resumen.total}</p>
          <p className="text-xs text-gray-500">Total</p>
        </Card>
        <Card className="p-3 text-center bg-red-50 border-red-200">
          <p className="text-2xl font-bold text-red-600">{resumen.criticas}</p>
          <p className="text-xs text-red-600">Críticas</p>
        </Card>
        <Card className="p-3 text-center bg-orange-50 border-orange-200">
          <p className="text-2xl font-bold text-orange-600">{resumen.altas}</p>
          <p className="text-xs text-orange-600">Altas</p>
        </Card>
        <Card className="p-3 text-center bg-yellow-50 border-yellow-200">
          <p className="text-2xl font-bold text-yellow-600">{resumen.medias}</p>
          <p className="text-xs text-yellow-600">Medias</p>
        </Card>
        <Card className="p-3 text-center bg-blue-50 border-blue-200">
          <p className="text-2xl font-bold text-blue-600">{resumen.bajas}</p>
          <p className="text-xs text-blue-600">Bajas</p>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-4">
        <Select value={filtroTipo} onValueChange={setFiltroTipo}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="RETRASO">Retraso</SelectItem>
            <SelectItem value="VENCIMIENTO">Vencimiento</SelectItem>
            <SelectItem value="BLOQUEADA">Bloqueada</SelectItem>
            <SelectItem value="SOBRE_PRESUPUESTO">Presupuesto</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filtroSeveridad} onValueChange={setFiltroSeveridad}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Severidad" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="CRITICA">Crítica</SelectItem>
            <SelectItem value="ALTA">Alta</SelectItem>
            <SelectItem value="MEDIA">Media</SelectItem>
            <SelectItem value="BAJA">Baja</SelectItem>
          </SelectContent>
        </Select>

        {onRefresh && (
          <Button variant="outline" size="sm" onClick={onRefresh}>
            Actualizar
          </Button>
        )}
      </div>

      {/* Lista de alertas */}
      <div className="space-y-3">
        {alertasVisibles.length === 0 ? (
          <Card className="p-8 text-center">
            <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
            <p className="text-lg font-medium text-gray-900">¡Todo en orden!</p>
            <p className="text-gray-500">No hay alertas activas en este momento</p>
          </Card>
        ) : (
          alertasVisibles.map((alerta) => {
            const config = severidadConfig[alerta.severidad];
            const tipo = tipoConfig[alerta.tipo];
            const SeveridadIcon = config.icon;
            const TipoIcon = tipo.icon;

            return (
              <Card
                key={alerta.id}
                className={`p-4 border-l-4 cursor-pointer transition-all hover:shadow-md ${config.border} ${config.bg}`}
                onClick={() => handleVerOrden(alerta.ordenTrabajoId)}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-full ${config.bg}`}>
                    <SeveridadIcon className={`h-6 w-6 ${config.color}`} />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{alerta.titulo}</h3>
                      <Badge className={config.badge}>{alerta.severidad}</Badge>
                    </div>

                    <p className="text-sm text-gray-600 mb-2">{alerta.mensaje}</p>

                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <TipoIcon className={`h-4 w-4 ${tipo.color}`} />
                        {tipo.label}
                      </span>
                      <span className="flex items-center gap-1">
                        📋 {alerta.ordenNumero}
                      </span>
                      <span className="flex items-center gap-1">
                        🕐 {new Date(alerta.fechaCreacion).toLocaleDateString("es-CO")}
                      </span>
                    </div>
                  </div>

                  <Button variant="ghost" size="icon">
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

export default AlertasPanel;

