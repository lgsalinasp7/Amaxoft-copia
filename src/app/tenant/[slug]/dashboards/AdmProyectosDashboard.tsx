"use client";

/**
 * Dashboard de ADM Proyectos
 *
 * Muestra un resumen de proyectos Scrum, sprints activos, backlog,
 * métricas ágiles y alertas del sistema para ADM Proyectos.
 */

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useTenant } from "@/shared/components/TenantProvider";
import {
  FolderKanban,
  Timer,
  ListTodo,
  TrendingUp,
  AlertTriangle,
  Users,
  Plus,
  ArrowRight,
  BarChart3,
  Zap,
} from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface DashboardStats {
  proyectosActivos: number;
  sprintsActivos: number;
  itemsBacklog: number;
  itemsEnSprint: number;
  velocidadPromedio: number;
  impedimentosActivos: number;
  eventosHoy: number;
  miembrosEquipo: number;
}

interface SprintActivo {
  id: string;
  numero: number;
  nombre: string;
  objetivo: string | null;
  fechaFin: string;
  velocidadPlanificada: number | null;
  velocidadReal: number | null;
  proyecto: {
    id: string;
    nombre: string;
  };
}

interface ProyectoActivo {
  id: string;
  nombre: string;
  estado: string;
  porcentajeAvance: number;
  sprintActual: SprintActivo | null;
}

export default function AdmProyectosDashboard() {
  const { tenantSlug } = useTenant();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [sprintsActivos, setSprintsActivos] = useState<SprintActivo[]>([]);
  const [proyectosActivos, setProyectosActivos] = useState<ProyectoActivo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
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
          proyectosActivos: 0,
          sprintsActivos: 0,
          itemsBacklog: 0,
          itemsEnSprint: 0,
          velocidadPromedio: 0,
          impedimentosActivos: 0,
          eventosHoy: 0,
          miembrosEquipo: 0,
        });
      }

      // Cargar sprints activos
      const sprintsResponse = await fetch(
        `/api/tenant/${tenantSlug}/sprints?estado=EN_PROGRESO&limit=5`
      );
      if (sprintsResponse.ok) {
        const sprintsData = await sprintsResponse.json();
        setSprintsActivos(sprintsData.data || []);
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
        proyectosActivos: 0,
        sprintsActivos: 0,
        itemsBacklog: 0,
        itemsEnSprint: 0,
        velocidadPromedio: 0,
        impedimentosActivos: 0,
        eventosHoy: 0,
        miembrosEquipo: 0,
      });
    } finally {
      setIsLoading(false);
    }
  }, [tenantSlug]);

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantSlug]);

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
          <h1 className="text-2xl font-bold text-gray-900">ADM Proyectos</h1>
          <p className="text-gray-500">Gestión ágil de proyectos con Scrum</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/tenant/${tenantSlug}/proyectos/nuevo`}>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Proyecto
            </Button>
          </Link>
        </div>
      </div>

      {/* Estadísticas principales Scrum */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
            <div className="rounded-full bg-blue-100 p-3">
              <Timer className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.sprintsActivos || 0}</p>
              <p className="text-sm text-gray-500">Sprints Activos</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-green-100 p-3">
              <ListTodo className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.itemsBacklog || 0}</p>
              <p className="text-sm text-gray-500">Items en Backlog</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-full bg-orange-100 p-3">
              <Zap className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.velocidadPromedio || 0}</p>
              <p className="text-sm text-gray-500">Velocidad Promedio</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sprints activos y Proyectos */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sprints activos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Sprints Activos</CardTitle>
            <Link href={`/tenant/${tenantSlug}/sprints`}>
              <Button variant="ghost" size="sm">
                Ver todos
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {sprintsActivos.length === 0 ? (
              <div className="py-8 text-center text-gray-500">
                <Timer className="mx-auto mb-2 h-12 w-12 text-gray-300" />
                <p>No hay sprints activos</p>
                <Link href={`/tenant/${tenantSlug}/proyectos/nuevo`}>
                  <Button variant="outline" size="sm" className="mt-4">
                    Crear primer proyecto
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {sprintsActivos.map((sprint) => {
                  const fechaFin = new Date(sprint.fechaFin);
                  const hoy = new Date();
                  const diasRestantes = Math.max(
                    0,
                    Math.ceil((fechaFin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24))
                  );
                  const porcentajeCompletado =
                    sprint.velocidadPlanificada && sprint.velocidadPlanificada > 0
                      ? Math.round(
                          ((sprint.velocidadReal || 0) / sprint.velocidadPlanificada) * 100
                        )
                      : 0;

                  return (
                    <Link
                      key={sprint.id}
                      href={`/tenant/${tenantSlug}/sprints/${sprint.id}`}
                      className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-gray-900">
                            {sprint.nombre} - {sprint.proyecto.nombre}
                          </p>
                          <Badge variant="outline">Sprint {sprint.numero}</Badge>
                        </div>
                        {sprint.objetivo && (
                          <p className="text-sm text-gray-500 line-clamp-1">{sprint.objetivo}</p>
                        )}
                        <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                          <span>{diasRestantes} días restantes</span>
                          {sprint.velocidadPlanificada && (
                            <span>
                              {sprint.velocidadReal || 0}/{sprint.velocidadPlanificada} SP
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="mb-1 flex items-center justify-end gap-2">
                          <div className="h-2 w-24 rounded-full bg-gray-200">
                            <div
                              className="h-full rounded-full bg-blue-600"
                              style={{ width: `${Math.min(porcentajeCompletado, 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{porcentajeCompletado}%</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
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
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{proyecto.nombre}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-sm text-gray-500">
                          Estado: {proyecto.estado?.replace("_", " ") || "ACTIVO"}
                        </span>
                        {proyecto.sprintActual && (
                          <Badge variant="secondary" className="text-xs">
                            Sprint {proyecto.sprintActual.numero}
                          </Badge>
                        )}
                      </div>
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

      {/* Métricas Scrum */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Métricas Scrum</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="flex items-center justify-between rounded-lg bg-blue-50 p-4">
              <div className="flex items-center gap-3">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                <span className="font-medium">Items en Sprint</span>
              </div>
              <span className="text-2xl font-bold text-blue-600">{stats?.itemsEnSprint || 0}</span>
            </div>

            {stats?.impedimentosActivos && stats.impedimentosActivos > 0 && (
              <div className="flex items-center justify-between rounded-lg bg-red-50 p-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <span className="font-medium">Impedimentos</span>
                </div>
                <span className="text-2xl font-bold text-red-600">{stats.impedimentosActivos}</span>
              </div>
            )}

            {stats?.eventosHoy && stats.eventosHoy > 0 && (
              <div className="flex items-center justify-between rounded-lg bg-green-50 p-4">
                <div className="flex items-center gap-3">
                  <Timer className="h-5 w-5 text-green-600" />
                  <span className="font-medium">Eventos Hoy</span>
                </div>
                <span className="text-2xl font-bold text-green-600">{stats.eventosHoy}</span>
              </div>
            )}

            <div className="flex items-center justify-between rounded-lg bg-purple-50 p-4">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-purple-600" />
                <span className="font-medium">Miembros Equipo</span>
              </div>
              <span className="text-2xl font-bold text-purple-600">
                {stats?.miembrosEquipo || 0}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
