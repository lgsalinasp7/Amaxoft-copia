"use client";

/**
 * Dashboard de ADM Restaurante
 *
 * KPIs y gráficos históricos de reservas para el producto ADM Restaurante
 */

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTenant } from "@/shared/components/TenantProvider";
import {
  TrendingUp,
  Calendar,
  Users,
  CalendarCheck,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";

// Tipos
interface KPICard {
  title: string;
  value: number | string;
  change?: number;
  changeLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface DashboardStats {
  reservasHoy: number;
  reservasEsteMes: number;
  reservasConfirmadas: number;
  reservasCotizadas: number;
  eventosEsteMes: number;
  mesasEsteMes: number;
  totalPersonasEsteMes: number;
  tasaConfirmacion: number;
}

export default function AdmReservasDashboard() {
  const { tenantSlug } = useTenant();
  const [periodo, setPeriodo] = useState("mensual");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/tenant/${tenantSlug}/dashboard/stats`);
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Error cargando estadísticas:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [tenantSlug]);

  // KPIs basados en datos reales
  const kpis: KPICard[] = stats
    ? [
        {
          title: "Reservas Hoy",
          value: stats.reservasHoy,
          icon: Calendar,
          color: "text-blue-600 bg-blue-100",
        },
        {
          title: "Reservas Este Mes",
          value: stats.reservasEsteMes,
          icon: CalendarCheck,
          color: "text-purple-600 bg-purple-100",
        },
        {
          title: "Personas Este Mes",
          value: stats.totalPersonasEsteMes.toLocaleString(),
          icon: Users,
          color: "text-green-600 bg-green-100",
        },
        {
          title: "Tasa Confirmación",
          value: `${stats.tasaConfirmacion}%`,
          icon: FileText,
          color: "text-violet-600 bg-violet-100",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No se pudieron cargar las estadísticas</p>
      </div>
    );
  }

  // Datos para gráficos (simplificados por ahora, se pueden mejorar con API de analítica)
  const reservasPorMes = [
    { mes: "Ene", total: 0, eventos: 0, mesas: 0 },
    { mes: "Feb", total: 0, eventos: 0, mesas: 0 },
    { mes: "Mar", total: 0, eventos: 0, mesas: 0 },
    { mes: "Abr", total: 0, eventos: 0, mesas: 0 },
    {
      mes: "May",
      total: stats.reservasEsteMes,
      eventos: stats.eventosEsteMes,
      mesas: stats.mesasEsteMes,
    },
  ];

  const reservasPorMotivo = [
    { motivo: "Confirmadas", total: stats.reservasConfirmadas, porcentaje: stats.tasaConfirmacion },
    {
      motivo: "Cotizadas",
      total: stats.reservasCotizadas,
      porcentaje: 100 - stats.tasaConfirmacion,
    },
  ];

  const maxReservas = Math.max(...reservasPorMes.map((m) => m.total), 1);

  return (
    <div className="space-y-4">
      {/* Acciones */}
      <div className="flex items-center justify-between">
        <Select value={periodo} onValueChange={setPeriodo}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="semanal">Semanal</SelectItem>
            <SelectItem value="mensual">Mensual</SelectItem>
            <SelectItem value="anual">Anual</SelectItem>
          </SelectContent>
        </Select>
        <Link href={`/tenant/${tenantSlug}/reservas/nueva`}>
          <Button className="bg-violet-600 hover:bg-violet-700">
            <Plus className="mr-2 h-4 w-4" />
            Nueva Reserva
          </Button>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const isPositive = (kpi.change || 0) > 0;
          const isNegative = kpi.title === "Tasa de Cancelación" ? isPositive : !isPositive;

          return (
            <Card key={kpi.title}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{kpi.title}</p>
                    <p className="text-3xl font-bold mt-1">{kpi.value}</p>
                    {kpi.change !== undefined && (
                      <div className="flex items-center gap-1 mt-2">
                        {kpi.title === "Tasa de Cancelación" ? (
                          isNegative ? (
                            <ArrowDownRight className="h-4 w-4 text-green-500" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4 text-red-500" />
                          )
                        ) : isPositive ? (
                          <ArrowUpRight className="h-4 w-4 text-green-500" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4 text-red-500" />
                        )}
                        <span
                          className={cn(
                            "text-sm font-medium",
                            kpi.title === "Tasa de Cancelación"
                              ? isNegative
                                ? "text-green-600"
                                : "text-red-600"
                              : isPositive
                                ? "text-green-600"
                                : "text-red-600"
                          )}
                        >
                          {Math.abs(kpi.change)}%
                        </span>
                        <span className="text-sm text-gray-400">{kpi.changeLabel}</span>
                      </div>
                    )}
                  </div>
                  <div className={cn("p-3 rounded-lg", kpi.color)}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Gráfico de Barras - Reservas por Mes */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Reservas por Mes</CardTitle>
            <CardDescription>Evolución de reservas en los últimos meses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end justify-around gap-2">
              {reservasPorMes.map((mes) => {
                const alturaMesas = (mes.mesas / maxReservas) * 100;
                const alturaEventos = (mes.eventos / maxReservas) * 100;

                return (
                  <div key={mes.mes} className="flex flex-col items-center gap-2 flex-1">
                    <div className="flex gap-1 h-48 items-end">
                      <div
                        className="w-6 bg-blue-500 rounded-t transition-all"
                        style={{ height: `${alturaMesas}%` }}
                        title={`Mesas: ${mes.mesas}`}
                      />
                      <div
                        className="w-6 bg-yellow-500 rounded-t transition-all"
                        style={{ height: `${alturaEventos}%` }}
                        title={`Eventos: ${mes.eventos}`}
                      />
                    </div>
                    <span className="text-sm text-gray-600">{mes.mes}</span>
                    <span className="text-xs font-medium text-gray-900">{mes.total}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded" />
                <span className="text-sm text-gray-600">Mesas</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded" />
                <span className="text-sm text-gray-600">Eventos</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reservas por Motivo */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Reservas por Motivo</CardTitle>
            <CardDescription>Distribución de motivos de reserva</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reservasPorMotivo.map((item) => (
                <div key={item.motivo}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{item.motivo}</span>
                    <span className="text-sm text-gray-500">
                      {item.total} ({item.porcentaje}%)
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-violet-500 rounded-full transition-all"
                      style={{ width: `${item.porcentaje}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Estadísticas Adicionales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-purple-500" />
              Confirmadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-purple-600">{stats.reservasConfirmadas}</p>
            <p className="text-sm text-gray-500">reservas confirmadas este mes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-500" />
              Cotizadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-600">{stats.reservasCotizadas}</p>
            <p className="text-sm text-gray-500">reservas pendientes de confirmar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-green-500" />
              Eventos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{stats.eventosEsteMes}</p>
            <p className="text-sm text-gray-500">eventos este mes</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
