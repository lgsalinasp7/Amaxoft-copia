/**
 * Dashboard Principal del Tenant
 *
 * Muestra un resumen de las órdenes de trabajo, actividades pendientes,
 * métricas clave y alertas del sistema.
 */

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ClipboardList,
  Clock,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Plus,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardStats {
  ordenesActivas: number;
  ordenesCompletadas: number;
  actividadesPendientes: number;
  actividadesVencidas: number;
  horasRegistradasHoy: number;
  alertasActivas: number;
}

interface OrdenReciente {
  id: string;
  numero: string;
  nombre: string;
  estado: string;
  porcentajeAvance: number;
  fechaFinEstimada: string;
}

export default function TenantDashboardPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [ordenesRecientes, setOrdenesRecientes] = useState<OrdenReciente[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // TODO: Cargar datos reales desde la API
    // Simulando datos por ahora
    setTimeout(() => {
      setStats({
        ordenesActivas: 5,
        ordenesCompletadas: 12,
        actividadesPendientes: 23,
        actividadesVencidas: 2,
        horasRegistradasHoy: 6.5,
        alertasActivas: 3,
      });

      setOrdenesRecientes([
        {
          id: "1",
          numero: "OT-000001",
          nombre: "Proyecto de Implementación ERP",
          estado: "EN_PROGRESO",
          porcentajeAvance: 65,
          fechaFinEstimada: "2025-01-15",
        },
        {
          id: "2",
          numero: "OT-000002",
          nombre: "Migración de Datos",
          estado: "EN_PROGRESO",
          porcentajeAvance: 40,
          fechaFinEstimada: "2025-01-20",
        },
        {
          id: "3",
          numero: "OT-000003",
          nombre: "Capacitación de Personal",
          estado: "PENDIENTE",
          porcentajeAvance: 0,
          fechaFinEstimada: "2025-02-01",
        },
      ]);

      setIsLoading(false);
    }, 500);
  }, [slug]);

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
          <h1 className="text-2xl font-bold text-gray-900">
            Órdenes de Trabajo
          </h1>
          <p className="text-gray-500">
            Resumen general del sistema
          </p>
        </div>
        <Link href={`/tenant/${slug}/ordenes/nueva`}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Orden
          </Button>
        </Link>
      </div>

      {/* Estadísticas principales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-blue-100 p-3">
              <ClipboardList className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.ordenesActivas}</p>
              <p className="text-sm text-gray-500">Órdenes Activas</p>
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
              <p className="text-sm text-gray-500">Completadas este mes</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-yellow-100 p-3">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.actividadesPendientes}</p>
              <p className="text-sm text-gray-500">Actividades Pendientes</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-red-100 p-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.alertasActivas}</p>
              <p className="text-sm text-gray-500">Alertas Activas</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Órdenes recientes y Actividades */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Órdenes recientes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Órdenes Recientes</CardTitle>
            <Link href={`/tenant/${slug}/ordenes`}>
              <Button variant="ghost" size="sm">
                Ver todas
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {ordenesRecientes.map((orden) => (
                <Link
                  key={orden.id}
                  href={`/tenant/${slug}/ordenes/${orden.id}`}
                  className="flex items-center justify-between rounded-lg border p-4 hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {orden.numero} - {orden.nombre}
                    </p>
                    <p className="text-sm text-gray-500">
                      Vence: {new Date(orden.fechaFinEstimada).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="mb-1 flex items-center justify-end gap-2">
                      <div className="h-2 w-24 rounded-full bg-gray-200">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{ width: `${orden.porcentajeAvance}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">
                        {orden.porcentajeAvance}%
                      </span>
                    </div>
                    <span
                      className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${
                        orden.estado === "EN_PROGRESO"
                          ? "bg-blue-100 text-blue-700"
                          : orden.estado === "COMPLETADA"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {orden.estado.replace("_", " ")}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Métricas de hoy */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Métricas del Día</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg bg-blue-50 p-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  <span className="font-medium">Horas Registradas Hoy</span>
                </div>
                <span className="text-2xl font-bold text-blue-600">
                  {stats?.horasRegistradasHoy}h
                </span>
              </div>

              {stats?.actividadesVencidas && stats.actividadesVencidas > 0 && (
                <div className="flex items-center justify-between rounded-lg bg-red-50 p-4">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    <span className="font-medium">Actividades Vencidas</span>
                  </div>
                  <span className="text-2xl font-bold text-red-600">
                    {stats.actividadesVencidas}
                  </span>
                </div>
              )}

              <div className="rounded-lg border p-4">
                <h4 className="mb-2 font-medium text-gray-900">
                  Consejo del día
                </h4>
                <p className="text-sm text-gray-600">
                  Revisa las actividades vencidas y actualiza sus fechas si es
                  necesario. Mantener las órdenes actualizadas ayuda a tu equipo
                  a mantenerse organizado.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

