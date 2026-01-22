/**
 * Lista de Órdenes de Trabajo
 *
 * Muestra todas las órdenes con filtros, búsqueda y opciones de vista.
 */

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Filter,
  LayoutGrid,
  List,
  Clock,
  CheckCircle,
  Pause,
  XCircle,
  ChevronRight,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

interface OrdenTrabajo {
  id: string;
  numero: string;
  nombre: string;
  descripcion: string | null;
  estado: string;
  prioridad: string;
  fechaInicio: string;
  fechaFinEstimada: string;
  porcentajeAvance: number;
  responsable: {
    id: string;
    nombre: string;
  } | null;
  actividadesTotal: number;
  actividadesCompletadas: number;
}

const estadoConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  PENDIENTE: { icon: Clock, color: "text-gray-600", bg: "bg-gray-100" },
  EN_PROGRESO: { icon: Clock, color: "text-blue-600", bg: "bg-blue-100" },
  PAUSADA: { icon: Pause, color: "text-yellow-600", bg: "bg-yellow-100" },
  COMPLETADA: { icon: CheckCircle, color: "text-green-600", bg: "bg-green-100" },
  CANCELADA: { icon: XCircle, color: "text-red-600", bg: "bg-red-100" },
};

const prioridadConfig: Record<string, { label: string; color: string }> = {
  BAJA: { label: "Baja", color: "bg-gray-100 text-gray-700" },
  MEDIA: { label: "Media", color: "bg-blue-100 text-blue-700" },
  ALTA: { label: "Alta", color: "bg-orange-100 text-orange-700" },
  URGENTE: { label: "Urgente", color: "bg-red-100 text-red-700" },
};

export default function OrdenesPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";

  const [ordenes, setOrdenes] = useState<OrdenTrabajo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [searchTerm, setSearchTerm] = useState("");
  const [estadoFilter, setEstadoFilter] = useState<string>("all");
  const [prioridadFilter, setPrioridadFilter] = useState<string>("all");

  useEffect(() => {
    // TODO: Cargar datos reales desde la API del tenant
    setTimeout(() => {
      setOrdenes([
        {
          id: "1",
          numero: "OT-000001",
          nombre: "Implementación Sistema ERP",
          descripcion: "Proyecto de implementación del nuevo sistema ERP para la empresa",
          estado: "EN_PROGRESO",
          prioridad: "ALTA",
          fechaInicio: "2024-12-01",
          fechaFinEstimada: "2025-01-15",
          porcentajeAvance: 65,
          responsable: { id: "u1", nombre: "Juan Pérez" },
          actividadesTotal: 20,
          actividadesCompletadas: 13,
        },
        {
          id: "2",
          numero: "OT-000002",
          nombre: "Migración Base de Datos",
          descripcion: "Migración de datos del sistema legacy al nuevo sistema",
          estado: "EN_PROGRESO",
          prioridad: "MEDIA",
          fechaInicio: "2024-12-10",
          fechaFinEstimada: "2025-01-20",
          porcentajeAvance: 40,
          responsable: { id: "u2", nombre: "María García" },
          actividadesTotal: 15,
          actividadesCompletadas: 6,
        },
        {
          id: "3",
          numero: "OT-000003",
          nombre: "Capacitación de Personal",
          descripcion: null,
          estado: "PENDIENTE",
          prioridad: "MEDIA",
          fechaInicio: "2025-01-25",
          fechaFinEstimada: "2025-02-15",
          porcentajeAvance: 0,
          responsable: null,
          actividadesTotal: 8,
          actividadesCompletadas: 0,
        },
        {
          id: "4",
          numero: "OT-000004",
          nombre: "Auditoría de Seguridad",
          descripcion: "Revisión de seguridad del sistema implementado",
          estado: "COMPLETADA",
          prioridad: "ALTA",
          fechaInicio: "2024-11-01",
          fechaFinEstimada: "2024-11-30",
          porcentajeAvance: 100,
          responsable: { id: "u3", nombre: "Carlos López" },
          actividadesTotal: 12,
          actividadesCompletadas: 12,
        },
      ]);
      setIsLoading(false);
    }, 500);
  }, [slug]);

  // Filtrar órdenes
  const filteredOrdenes = ordenes.filter((orden) => {
    const matchSearch =
      orden.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      orden.numero.toLowerCase().includes(searchTerm.toLowerCase());
    const matchEstado = estadoFilter === "all" || orden.estado === estadoFilter;
    const matchPrioridad = prioridadFilter === "all" || orden.prioridad === prioridadFilter;
    return matchSearch && matchEstado && matchPrioridad;
  });

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <ProtectedTenantPage permission="ordenes.ver" pageTitle="Órdenes de Trabajo">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Órdenes de Trabajo</h1>
            <p className="text-gray-500">{filteredOrdenes.length} orden(es) encontrada(s)</p>
          </div>
          <PermissionGate permission="ordenes.crear">
            <Link href={`/tenant/${slug}/ordenes/nueva`}>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nueva Orden
              </Button>
            </Link>
          </PermissionGate>
        </div>

        {/* Filtros y búsqueda */}
        <div className="flex flex-col gap-4 rounded-lg border bg-white p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              type="search"
              placeholder="Buscar por nombre o número..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <Select value={estadoFilter} onValueChange={setEstadoFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="PENDIENTE">Pendiente</SelectItem>
                <SelectItem value="EN_PROGRESO">En Progreso</SelectItem>
                <SelectItem value="PAUSADA">Pausada</SelectItem>
                <SelectItem value="COMPLETADA">Completada</SelectItem>
                <SelectItem value="CANCELADA">Cancelada</SelectItem>
              </SelectContent>
            </Select>

            <Select value={prioridadFilter} onValueChange={setPrioridadFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Prioridad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="BAJA">Baja</SelectItem>
                <SelectItem value="MEDIA">Media</SelectItem>
                <SelectItem value="ALTA">Alta</SelectItem>
                <SelectItem value="URGENTE">Urgente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1 border-l pl-4">
            <Button
              variant={viewMode === "cards" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setViewMode("cards")}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Lista de órdenes */}
        {viewMode === "cards" ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredOrdenes.map((orden) => {
              const config = estadoConfig[orden.estado];
              const Icon = config?.icon || Clock;

              return (
                <Card
                  key={orden.id}
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => router.push(`/tenant/${slug}/ordenes/${orden.id}`)}
                >
                  <CardContent className="p-4">
                    <div className="mb-3 flex items-start justify-between">
                      <div>
                        <p className="text-sm text-gray-500">{orden.numero}</p>
                        <h3 className="font-semibold text-gray-900">{orden.nombre}</h3>
                      </div>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${prioridadConfig[orden.prioridad]?.color}`}
                      >
                        {prioridadConfig[orden.prioridad]?.label}
                      </span>
                    </div>

                    {orden.descripcion && (
                      <p className="mb-3 text-sm text-gray-600 line-clamp-2">{orden.descripcion}</p>
                    )}

                    <div className="mb-3 flex items-center gap-2">
                      <div className={`rounded-full p-1.5 ${config?.bg}`}>
                        <Icon className={`h-3 w-3 ${config?.color}`} />
                      </div>
                      <span className="text-sm text-gray-600">
                        {orden.estado.replace("_", " ")}
                      </span>
                    </div>

                    <div className="mb-3">
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="text-gray-500">Progreso</span>
                        <span className="font-medium">{orden.porcentajeAvance}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-200">
                        <div
                          className="h-full rounded-full bg-blue-600 transition-all"
                          style={{ width: `${orden.porcentajeAvance}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        {orden.actividadesCompletadas} de {orden.actividadesTotal} actividades
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="text-gray-500">
                        {orden.responsable ? (
                          <span>👤 {orden.responsable.nombre}</span>
                        ) : (
                          <span className="text-gray-400">Sin asignar</span>
                        )}
                      </div>
                      <div className="text-gray-500">
                        📅 {new Date(orden.fechaFinEstimada).toLocaleDateString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="rounded-lg border bg-white">
            <table className="w-full">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Orden</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Estado</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Prioridad
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Progreso
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Responsable
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                    Fecha Fin
                  </th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredOrdenes.map((orden) => (
                  <tr
                    key={orden.id}
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => router.push(`/tenant/${slug}/ordenes/${orden.id}`)}
                  >
                    <td className="px-4 py-3">
                      <p className="text-xs text-gray-500">{orden.numero}</p>
                      <p className="font-medium text-gray-900">{orden.nombre}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${estadoConfig[orden.estado]?.bg} ${estadoConfig[orden.estado]?.color}`}
                      >
                        {orden.estado.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${prioridadConfig[orden.prioridad]?.color}`}
                      >
                        {prioridadConfig[orden.prioridad]?.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${orden.porcentajeAvance}%` }}
                          />
                        </div>
                        <span className="text-sm">{orden.porcentajeAvance}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {orden.responsable?.nombre || "Sin asignar"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(orden.fechaFinEstimada).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredOrdenes.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-lg border bg-white py-12">
            <ClipboardList className="mb-4 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">No se encontraron órdenes</p>
            <PermissionGate permission="ordenes.crear">
              <Link href={`/tenant/${slug}/ordenes/nueva`}>
                <Button variant="link" className="mt-2">
                  Crear primera orden
                </Button>
              </Link>
            </PermissionGate>
          </div>
        )}
      </div>
    </ProtectedTenantPage>
  );
}
