"use client";

/**
 * Dashboard de ADM Gerencial
 *
 * Muestra un resumen de las órdenes de trabajo, proyectos activos,
 * métricas clave y alertas del sistema para ADM Gerencial.
 */

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useTenant } from "@/shared/components/TenantProvider";
import {
  ClipboardList,
  Clock,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Plus,
  ArrowRight,
  FolderKanban,
} from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

interface DashboardStats {
  ordenesActivas: number;
  ordenesCompletadas: number;
  actividadesPendientes: number;
  actividadesVencidas: number;
  horasRegistradasHoy: number;
  alertasActivas: number;
  proyectosActivos: number;
}

interface OrdenReciente {
  id: string;
  numero: string;
  nombre: string;
  estado: string;
  porcentajeAvance: number;
  fechaFinEstimada: string;
}

interface ProyectoActivo {
  id: string;
  nombre: string;
  estado: string;
  porcentajeAvance: number;
}

export default function AdmGerencialDashboard() {
  const { tenantSlug } = useTenant();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [ordenesRecientes, setOrdenesRecientes] = useState<OrdenReciente[]>([]);
  const [proyectosActivos, setProyectosActivos] = useState<ProyectoActivo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [tenantSlug]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);

      // Cargar estadísticas
      const statsResponse = await fetch(`/api/tenant/${tenantSlug}/dashboard/stats`);
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      } else {
        // Fallback a datos mock si la API no está disponible
        setStats({
          ordenesActivas: 0,
          ordenesCompletadas: 0,
          actividadesPendientes: 0,
          actividadesVencidas: 0,
          horasRegistradasHoy: 0,
          alertasActivas: 0,
          proyectosActivos: 0,
        });
      }

      // Cargar órdenes recientes
      const ordenesResponse = await fetch(
        `/api/tenant/${tenantSlug}/ordenes?limit=5&sortBy=fechaCreacion&sortOrder=desc`
      );
      if (ordenesResponse.ok) {
        const ordenesData = await ordenesResponse.json();
        setOrdenesRecientes(ordenesData.data || []);
      }

      // Cargar proyectos activos
      const proyectosResponse = await fetch(
        `/api/tenant/${tenantSlug}/proyectos?estado=ACTIVO&limit=5`
      );
      if (proyectosResponse.ok) {
        const proyectosData = await proyectosResponse.json();
        setProyectosActivos(proyectosData.data || []);
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      toast.error("Error al cargar datos del dashboard");
      // Usar datos por defecto en caso de error
      setStats({
        ordenesActivas: 0,
        ordenesCompletadas: 0,
        actividadesPendientes: 0,
        actividadesVencidas: 0,
        horasRegistradasHoy: 0,
        alertasActivas: 0,
        proyectosActivos: 0,
      });
    } finally {
      setIsLoading(false);
    }
  }, [tenantSlug]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <LoadingSpinner size="sm" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ADM Gerencial</h1>
          <p className="text-gray-500">Resumen general del sistema</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/tenant/${tenantSlug}/ordenes-trabajo/nueva`}>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Orden
            </Button>
          </Link>
          <Link href={`/tenant/${tenantSlug}/proyectos/nuevo`}>
            <Button variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Proyecto
            </Button>
          </Link>
        </div>
      </div>

      {/* Estadísticas principales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-blue-100 p-3">
              <ClipboardList className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.ordenesActivas || 0}</p>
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
              <p className="text-2xl font-bold">{stats?.ordenesCompletadas || 0}</p>
              <p className="text-sm text-gray-500">Completadas este mes</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-purple-100 p-3">
              <FolderKanban className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.proyectosActivos || 0}</p>
              <p className="text-sm text-gray-500">Proyectos Activos</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-yellow-100 p-3">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.actividadesPendientes || 0}</p>
              <p className="text-sm text-gray-500">Actividades Pendientes</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Órdenes recientes y Proyectos activos */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Órdenes recientes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Órdenes Recientes</CardTitle>
            <Link href={`/tenant/${tenantSlug}/ordenes-trabajo`}>
              <Button variant="ghost" size="sm">
                Ver todas
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {ordenesRecientes.length === 0 ? (
              <div className="py-8 text-center text-gray-500">
                <ClipboardList className="mx-auto mb-2 h-12 w-12 text-gray-300" />
                <p>No hay órdenes recientes</p>
                <Link href={`/tenant/${tenantSlug}/ordenes-trabajo/nueva`}>
                  <Button variant="outline" size="sm" className="mt-4">
                    Crear primera orden
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {ordenesRecientes.map((orden) => (
                  <Link
                    key={orden.id}
                    href={`/tenant/${tenantSlug}/ordenes-trabajo/${orden.id}`}
                    className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {orden.numero} - {orden.nombre}
                      </p>
                      <p className="text-sm text-gray-500">
                        Vence:{" "}
                        {orden.fechaFinEstimada
                          ? new Date(orden.fechaFinEstimada).toLocaleDateString()
                          : "Sin fecha"}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="mb-1 flex items-center justify-end gap-2">
                        <div className="h-2 w-24 rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${orden.porcentajeAvance || 0}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{orden.porcentajeAvance || 0}%</span>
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
                        {orden.estado?.replace("_", " ") || "PENDIENTE"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Proyectos activos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Proyectos Activos</CardTitle>
            <Link href={`/tenant/${tenantSlug}/proyectos`}>
              <Button variant="ghost" size="sm">
                Ver todos
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {proyectosActivos.length === 0 ? (
              <div className="py-8 text-center text-gray-500">
                <FolderKanban className="mx-auto mb-2 h-12 w-12 text-gray-300" />
                <p>No hay proyectos activos</p>
                <Link href={`/tenant/${tenantSlug}/proyectos/nuevo`}>
                  <Button variant="outline" size="sm" className="mt-4">
                    Crear primer proyecto
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {proyectosActivos.map((proyecto) => (
                  <Link
                    key={proyecto.id}
                    href={`/tenant/${tenantSlug}/proyectos/${proyecto.id}`}
                    className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{proyecto.nombre}</p>
                      <p className="text-sm text-gray-500">
                        Estado: {proyecto.estado?.replace("_", " ") || "ACTIVO"}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="mb-1 flex items-center justify-end gap-2">
                        <div className="h-2 w-24 rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-purple-600"
                            style={{ width: `${proyecto.porcentajeAvance || 0}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">
                          {proyecto.porcentajeAvance || 0}%
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Métricas del día */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Métricas del Día</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center justify-between rounded-lg bg-blue-50 p-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <span className="font-medium">Horas Registradas Hoy</span>
              </div>
              <span className="text-2xl font-bold text-blue-600">
                {stats?.horasRegistradasHoy || 0}h
              </span>
            </div>

            {stats?.actividadesVencidas && stats.actividadesVencidas > 0 && (
              <div className="flex items-center justify-between rounded-lg bg-red-50 p-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <span className="font-medium">Actividades Vencidas</span>
                </div>
                <span className="text-2xl font-bold text-red-600">{stats.actividadesVencidas}</span>
              </div>
            )}

            {stats?.alertasActivas && stats.alertasActivas > 0 && (
              <div className="flex items-center justify-between rounded-lg bg-orange-50 p-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  <span className="font-medium">Alertas Activas</span>
                </div>
                <span className="text-2xl font-bold text-orange-600">{stats.alertasActivas}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
