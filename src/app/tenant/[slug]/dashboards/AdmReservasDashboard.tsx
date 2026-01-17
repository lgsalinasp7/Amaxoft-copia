"use client";

/**
 * Dashboard de ADM Reservas
 *
 * KPIs y gráficos históricos de reservas para el producto ADM Gestión de Reservas
 */

import React, { useState } from "react";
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

// Tipos
interface KPICard {
  title: string;
  value: number | string;
  change?: number;
  changeLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export default function AdmReservasDashboard() {
  const { tenantSlug } = useTenant();
  const [periodo, setPeriodo] = useState("mensual");

  // KPIs Mock
  const kpis: KPICard[] = [
    {
      title: "Total Reservas",
      value: 156,
      change: 12.5,
      changeLabel: "vs mes anterior",
      icon: Calendar,
      color: "text-blue-600 bg-blue-100",
    },
    {
      title: "Eventos",
      value: 24,
      change: 8.3,
      changeLabel: "vs mes anterior",
      icon: CalendarCheck,
      color: "text-purple-600 bg-purple-100",
    },
    {
      title: "Personas Atendidas",
      value: "1,245",
      change: 15.2,
      changeLabel: "vs mes anterior",
      icon: Users,
      color: "text-green-600 bg-green-100",
    },
    {
      title: "Tasa de Cancelación",
      value: "8.5%",
      change: -2.1,
      changeLabel: "vs mes anterior",
      icon: XCircle,
      color: "text-red-600 bg-red-100",
    },
  ];

  // Datos para gráficos mock
  const reservasPorMes = [
    { mes: "Ene", total: 120, eventos: 18, mesas: 102 },
    { mes: "Feb", total: 135, eventos: 20, mesas: 115 },
    { mes: "Mar", total: 142, eventos: 22, mesas: 120 },
    { mes: "Abr", total: 138, eventos: 19, mesas: 119 },
    { mes: "May", total: 156, eventos: 24, mesas: 132 },
  ];

  const reservasPorMotivo = [
    { motivo: "Cumpleaños", total: 45, porcentaje: 28.8 },
    { motivo: "Cena Empresarial", total: 32, porcentaje: 20.5 },
    { motivo: "Aniversario", total: 28, porcentaje: 17.9 },
    { motivo: "Evento Privado", total: 24, porcentaje: 15.4 },
    { motivo: "Graduación", total: 15, porcentaje: 9.6 },
    { motivo: "Otros", total: 12, porcentaje: 7.7 },
  ];

  const maxReservas = Math.max(...reservasPorMes.map((m) => m.total));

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
              <TrendingUp className="h-5 w-5 text-green-500" />
              Mejor Mes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">Mayo</p>
            <p className="text-sm text-gray-500">156 reservas totales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              Promedio de Personas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-600">8.5</p>
            <p className="text-sm text-gray-500">personas por evento</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-purple-500" />
              Tasa de Confirmación
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-purple-600">91.5%</p>
            <p className="text-sm text-gray-500">de reservas confirmadas</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
