/**
 * Detalle de Orden de Trabajo
 *
 * Muestra el detalle completo de una orden con:
 * - Información general
 * - Vista Kanban de actividades
 * - Vista Tabla de actividades
 * - Panel de recursos
 * - Progreso y métricas
 */

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  LayoutGrid,
  List,
  Users,
  Clock,
  Calendar,
  DollarSign,
  MoreVertical,
  Plus,
  Edit,
  Trash,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { toast } from "sonner";

interface Actividad {
  id: string;
  nombre: string;
  descripcion: string | null;
  estado: "PENDIENTE" | "EN_PROGRESO" | "COMPLETADA" | "BLOQUEADA";
  prioridad: string;
  orden: number;
  fechaInicio: string | null;
  fechaFinEstimada: string | null;
  horasEstimadas: number | null;
  horasReales: number | null;
  porcentaje: number;
  asignadoA: {
    id: string;
    nombre: string;
  } | null;
}

interface OrdenDetalle {
  id: string;
  numero: string;
  nombre: string;
  descripcion: string | null;
  estado: string;
  prioridad: string;
  fechaInicio: string;
  fechaFinEstimada: string;
  porcentajeAvance: number;
  presupuestoEstimado: number | null;
  costoReal: number | null;
  responsable: {
    id: string;
    nombre: string;
  } | null;
  actividades: Actividad[];
}

const estadoColors: Record<string, string> = {
  PENDIENTE: "bg-gray-100 text-gray-700 border-gray-300",
  EN_PROGRESO: "bg-blue-100 text-blue-700 border-blue-300",
  COMPLETADA: "bg-green-100 text-green-700 border-green-300",
  BLOQUEADA: "bg-red-100 text-red-700 border-red-300",
};

export default function OrdenDetallePage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";
  const ordenId = (params?.id as string) || "";

  const [orden, setOrden] = useState<OrdenDetalle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<"kanban" | "tabla">("kanban");

  useEffect(() => {
    loadOrden();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, ordenId]);

  const loadOrden = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/tenant/${slug}/ordenes/${ordenId}`);
      if (response.ok) {
        const data = await response.json();
        setOrden(data.data || data);
      } else {
        toast.error("Error al cargar la orden");
        router.push(`/tenant/${slug}/ordenes-trabajo`);
      }
    } catch (error) {
      console.error("Error loading orden:", error);
      toast.error("Error al cargar la orden");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || !orden) {
    return <LoadingSpinner size="sm" />;
  }

  // Agrupar actividades por estado para Kanban
  const actividadesPorEstado = {
    PENDIENTE: orden.actividades.filter((a) => a.estado === "PENDIENTE"),
    EN_PROGRESO: orden.actividades.filter((a) => a.estado === "EN_PROGRESO"),
    COMPLETADA: orden.actividades.filter((a) => a.estado === "COMPLETADA"),
    BLOQUEADA: orden.actividades.filter((a) => a.estado === "BLOQUEADA"),
  };

  const formatCurrency = (value: number | null) => {
    if (value === null) return "N/A";
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <ProtectedTenantPage permission="ordenes.ver" pageTitle="Detalle de Orden">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push(`/tenant/${slug}/ordenes-trabajo`)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <p className="text-sm text-gray-500">{orden.numero}</p>
              <h1 className="text-2xl font-bold text-gray-900">{orden.nombre}</h1>
              <div className="mt-2 flex items-center gap-2">
                <Badge
                  className={`${
                    orden.estado === "EN_PROGRESO"
                      ? "bg-blue-100 text-blue-700"
                      : orden.estado === "COMPLETADA"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {orden.estado.replace("_", " ")}
                </Badge>
                <Badge
                  className={`${
                    orden.prioridad === "ALTA" || orden.prioridad === "URGENTE"
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {orden.prioridad}
                </Badge>
              </div>
            </div>
          </div>

          <PermissionGate permission="ordenes.editar">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar Orden
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Marcar como Completada
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <PermissionGate permission="ordenes.eliminar">
                  <DropdownMenuItem className="text-red-600">
                    <Trash className="mr-2 h-4 w-4" />
                    Eliminar
                  </DropdownMenuItem>
                </PermissionGate>
              </DropdownMenuContent>
            </DropdownMenu>
          </PermissionGate>
        </div>

        {/* Métricas */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">Fecha Fin</p>
                <p className="font-semibold">
                  {new Date(orden.fechaFinEstimada).toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <Clock className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">Progreso</p>
                <p className="font-semibold">{orden.porcentajeAvance}%</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <DollarSign className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">Presupuesto</p>
                <p className="font-semibold">{formatCurrency(orden.presupuestoEstimado)}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <Users className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-sm text-gray-500">Responsable</p>
                <p className="font-semibold">{orden.responsable?.nombre || "Sin asignar"}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Descripción */}
        {orden.descripcion && (
          <Card>
            <CardHeader>
              <CardTitle>Descripción</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-wrap">{orden.descripcion}</p>
            </CardContent>
          </Card>
        )}

        {/* Actividades */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Actividades ({orden.actividades.length})</CardTitle>
            <div className="flex items-center gap-2">
              <PermissionGate permission="actividades.crear">
                <Button variant="outline" size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar
                </Button>
              </PermissionGate>
              <div className="flex items-center gap-1 border-l pl-2">
                <Button
                  variant={activeView === "kanban" ? "secondary" : "ghost"}
                  size="icon"
                  onClick={() => setActiveView("kanban")}
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                  variant={activeView === "tabla" ? "secondary" : "ghost"}
                  size="icon"
                  onClick={() => setActiveView("tabla")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {activeView === "kanban" ? (
              /* Vista Kanban */
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                {(["PENDIENTE", "EN_PROGRESO", "COMPLETADA", "BLOQUEADA"] as const).map(
                  (estado) => (
                    <div key={estado} className="rounded-lg bg-gray-50 p-3">
                      <h3 className="mb-3 flex items-center gap-2 font-medium text-gray-700">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            estado === "PENDIENTE"
                              ? "bg-gray-400"
                              : estado === "EN_PROGRESO"
                                ? "bg-blue-500"
                                : estado === "COMPLETADA"
                                  ? "bg-green-500"
                                  : "bg-red-500"
                          }`}
                        />
                        {estado.replace("_", " ")}
                        <span className="ml-auto text-sm text-gray-500">
                          {actividadesPorEstado[estado].length}
                        </span>
                      </h3>
                      <div className="space-y-2">
                        {actividadesPorEstado[estado].map((actividad) => (
                          <div
                            key={actividad.id}
                            className="cursor-pointer rounded-lg border bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
                          >
                            <p className="font-medium text-gray-900">{actividad.nombre}</p>
                            {actividad.descripcion && (
                              <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                                {actividad.descripcion}
                              </p>
                            )}
                            <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                              <span>{actividad.asignadoA?.nombre || "Sin asignar"}</span>
                              {actividad.fechaFinEstimada && (
                                <span>
                                  {new Date(actividad.fechaFinEstimada).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            {actividad.estado !== "COMPLETADA" && (
                              <div className="mt-2">
                                <div className="h-1.5 rounded-full bg-gray-200">
                                  <div
                                    className="h-full rounded-full bg-blue-500"
                                    style={{ width: `${actividad.porcentaje}%` }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                        {actividadesPorEstado[estado].length === 0 && (
                          <p className="py-4 text-center text-sm text-gray-400">Sin actividades</p>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            ) : (
              /* Vista Tabla */
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">#</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                        Actividad
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                        Estado
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                        Responsable
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                        Fecha Fin
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                        Horas
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                        Progreso
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {orden.actividades.map((actividad) => (
                      <tr key={actividad.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-500">{actividad.orden}</td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900">{actividad.nombre}</p>
                          {actividad.descripcion && (
                            <p className="text-sm text-gray-500">{actividad.descripcion}</p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-1 text-xs font-medium ${estadoColors[actividad.estado]}`}
                          >
                            {actividad.estado.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {actividad.asignadoA?.nombre || "Sin asignar"}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {actividad.fechaFinEstimada
                            ? new Date(actividad.fechaFinEstimada).toLocaleDateString()
                            : "-"}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {actividad.horasReales || 0} / {actividad.horasEstimadas || 0}h
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-16 rounded-full bg-gray-200">
                              <div
                                className="h-full rounded-full bg-blue-600"
                                style={{ width: `${actividad.porcentaje}%` }}
                              />
                            </div>
                            <span className="text-sm">{actividad.porcentaje}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedTenantPage>
  );
}
