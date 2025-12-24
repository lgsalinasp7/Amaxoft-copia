/**
 * Página de Reportes del Tenant
 *
 * Muestra métricas y reportes de las órdenes de trabajo:
 * - Progreso general
 * - Carga de trabajo por usuario
 * - Costos vs presupuesto
 * - Órdenes atrasadas
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ReporteStats {
  ordenesTotal: number;
  ordenesActivas: number;
  ordenesCompletadas: number;
  ordenesAtrasadas: number;
  progresoPromedio: number;
  presupuestoTotal: number;
  costoReal: number;
  horasRegistradas: number;
}

interface CargaUsuario {
  id: string;
  nombre: string;
  ordenesAsignadas: number;
  actividadesPendientes: number;
  horasRegistradas: number;
  capacidad: number;
}

export default function ReportesPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  const [stats, setStats] = useState<ReporteStats | null>(null);
  const [cargaUsuarios, setCargaUsuarios] = useState<CargaUsuario[]>([]);
  const [periodo, setPeriodo] = useState("mes");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // TODO: Cargar datos reales desde la API
    setTimeout(() => {
      setStats({
        ordenesTotal: 15,
        ordenesActivas: 5,
        ordenesCompletadas: 8,
        ordenesAtrasadas: 2,
        progresoPromedio: 68,
        presupuestoTotal: 45000000,
        costoReal: 32500000,
        horasRegistradas: 456,
      });

      setCargaUsuarios([
        {
          id: "u1",
          nombre: "Juan Pérez",
          ordenesAsignadas: 3,
          actividadesPendientes: 8,
          horasRegistradas: 145,
          capacidad: 160,
        },
        {
          id: "u2",
          nombre: "María García",
          ordenesAsignadas: 2,
          actividadesPendientes: 5,
          horasRegistradas: 120,
          capacidad: 160,
        },
        {
          id: "u3",
          nombre: "Carlos López",
          ordenesAsignadas: 4,
          actividadesPendientes: 12,
          horasRegistradas: 168,
          capacidad: 160,
        },
        {
          id: "u4",
          nombre: "Ana Martínez",
          ordenesAsignadas: 1,
          actividadesPendientes: 3,
          horasRegistradas: 80,
          capacidad: 160,
        },
      ]);

      setIsLoading(false);
    }, 500);
  }, [slug, periodo]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
          <p className="text-gray-500">Métricas y análisis de tus órdenes de trabajo</p>
        </div>
        <Select value={periodo} onValueChange={setPeriodo}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Período" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="semana">Esta semana</SelectItem>
            <SelectItem value="mes">Este mes</SelectItem>
            <SelectItem value="trimestre">Trimestre</SelectItem>
            <SelectItem value="anio">Este año</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Métricas principales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-blue-100 p-3">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.ordenesTotal}</p>
              <p className="text-sm text-gray-500">Órdenes Totales</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-green-100 p-3">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.ordenesCompletadas}</p>
              <p className="text-sm text-gray-500">Completadas</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-yellow-100 p-3">
              <Activity className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.progresoPromedio}%</p>
              <p className="text-sm text-gray-500">Progreso Promedio</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-red-100 p-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.ordenesAtrasadas}</p>
              <p className="text-sm text-gray-500">Atrasadas</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Presupuesto y Costos */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              Presupuesto vs Costo Real
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-gray-500">Presupuesto Total</span>
                  <span className="font-medium">
                    {formatCurrency(stats?.presupuestoTotal || 0)}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-gray-200">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: "100%" }} />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-gray-500">Costo Real</span>
                  <span className="font-medium">{formatCurrency(stats?.costoReal || 0)}</span>
                </div>
                <div className="h-3 rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-green-600"
                    style={{
                      width: `${((stats?.costoReal || 0) / (stats?.presupuestoTotal || 1)) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-green-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-green-700">Presupuesto disponible</span>
                  <span className="text-lg font-bold text-green-700">
                    {formatCurrency((stats?.presupuestoTotal || 0) - (stats?.costoReal || 0))}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              Horas Registradas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6 text-center">
              <p className="text-4xl font-bold text-blue-600">{stats?.horasRegistradas}h</p>
              <p className="text-gray-500">horas registradas este período</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-gray-50 p-4 text-center">
                <p className="text-2xl font-bold">{stats?.ordenesActivas}</p>
                <p className="text-sm text-gray-500">Órdenes activas</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-4 text-center">
                <p className="text-2xl font-bold">
                  {Math.round((stats?.horasRegistradas || 0) / (stats?.ordenesActivas || 1))}h
                </p>
                <p className="text-sm text-gray-500">Promedio por orden</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Carga de trabajo por usuario */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-600" />
            Carga de Trabajo por Usuario
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {cargaUsuarios.map((usuario) => {
              const porcentajeCarga = (usuario.horasRegistradas / usuario.capacidad) * 100;
              const sobrecargado = porcentajeCarga > 100;

              return (
                <div key={usuario.id} className="flex items-center gap-4 rounded-lg border p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 font-semibold text-gray-600">
                    {usuario.nombre.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-medium">{usuario.nombre}</span>
                      <span
                        className={`text-sm ${sobrecargado ? "text-red-600" : "text-gray-500"}`}
                      >
                        {usuario.horasRegistradas}h / {usuario.capacidad}h
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-200">
                      <div
                        className={`h-full rounded-full ${
                          sobrecargado ? "bg-red-500" : "bg-blue-600"
                        }`}
                        style={{
                          width: `${Math.min(porcentajeCarga, 100)}%`,
                        }}
                      />
                    </div>
                    <div className="mt-1 flex gap-4 text-xs text-gray-500">
                      <span>{usuario.ordenesAsignadas} órdenes</span>
                      <span>{usuario.actividadesPendientes} actividades pendientes</span>
                      {sobrecargado && (
                        <span className="text-red-600 font-medium">⚠️ Sobrecargado</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
