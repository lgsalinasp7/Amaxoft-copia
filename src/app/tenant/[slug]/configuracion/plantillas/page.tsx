/**
 * Página de Gestión de Plantillas del Tenant
 *
 * Permite crear y gestionar plantillas de órdenes de trabajo.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash,
  Copy,
  FileText,
  Clock,
  DollarSign,
  CheckCircle,
  Globe,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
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

interface Plantilla {
  id: string;
  nombre: string;
  descripcion: string | null;
  categoria: string | null;
  duracionEstimadaDias: number | null;
  presupuestoEstimado: number | null;
  actividadesCount: number;
  publica: boolean;
  usada: number; // Veces que ha sido usada
}

export default function PlantillasPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // TODO: Cargar datos reales desde la API
    setTimeout(() => {
      setPlantillas([
        {
          id: "p1",
          nombre: "Implementación de Software",
          descripcion: "Plantilla estándar para proyectos de implementación de software",
          categoria: "Tecnología",
          duracionEstimadaDias: 45,
          presupuestoEstimado: 15000000,
          actividadesCount: 12,
          publica: true,
          usada: 8,
        },
        {
          id: "p2",
          nombre: "Auditoría de Procesos",
          descripcion: "Plantilla para auditorías internas de procesos",
          categoria: "Consultoría",
          duracionEstimadaDias: 15,
          presupuestoEstimado: 5000000,
          actividadesCount: 8,
          publica: true,
          usada: 5,
        },
        {
          id: "p3",
          nombre: "Capacitación de Personal",
          descripcion: "Plantilla para programas de capacitación",
          categoria: "Recursos Humanos",
          duracionEstimadaDias: 10,
          presupuestoEstimado: 3000000,
          actividadesCount: 6,
          publica: false,
          usada: 3,
        },
        {
          id: "p4",
          nombre: "Migración de Datos",
          descripcion: "Plantilla para proyectos de migración de bases de datos",
          categoria: "Tecnología",
          duracionEstimadaDias: 20,
          presupuestoEstimado: 8000000,
          actividadesCount: 10,
          publica: true,
          usada: 12,
        },
        {
          id: "p5",
          nombre: "Desarrollo Web",
          descripcion: "Plantilla para desarrollo de sitios web",
          categoria: "Tecnología",
          duracionEstimadaDias: 30,
          presupuestoEstimado: 12000000,
          actividadesCount: 15,
          publica: false,
          usada: 6,
        },
      ]);
      setIsLoading(false);
    }, 500);
  }, [slug]);

  const filteredPlantillas = plantillas.filter(
    (p) =>
      p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.descripcion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.categoria?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCurrency = (value: number | null) => {
    if (value === null) return "N/A";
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
    <ProtectedTenantPage permission="configuracion.editar" pageTitle="Plantillas">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Plantillas</h1>
            <p className="text-gray-500">
              Crea y gestiona plantillas de órdenes de trabajo reutilizables
            </p>
          </div>
          <PermissionGate permission="configuracion.editar">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Plantilla
            </Button>
          </PermissionGate>
        </div>

        {/* Estadísticas */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <FileText className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{plantillas.length}</p>
                <p className="text-sm text-gray-500">Total plantillas</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <Globe className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{plantillas.filter((p) => p.publica).length}</p>
                <p className="text-sm text-gray-500">Públicas</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <Lock className="h-8 w-8 text-gray-600" />
              <div>
                <p className="text-2xl font-bold">{plantillas.filter((p) => !p.publica).length}</p>
                <p className="text-sm text-gray-500">Privadas</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <CheckCircle className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">
                  {plantillas.reduce((sum, p) => sum + p.usada, 0)}
                </p>
                <p className="text-sm text-gray-500">Veces usadas</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Búsqueda */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              type="search"
              placeholder="Buscar plantillas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Lista de plantillas */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPlantillas.map((plantilla) => (
            <Card key={plantilla.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="border-b bg-gray-50 p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-blue-100 p-2">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{plantilla.nombre}</h3>
                        {plantilla.categoria && (
                          <Badge variant="secondary" className="mt-1">
                            {plantilla.categoria}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Plus className="mr-2 h-4 w-4" />
                          Usar plantilla
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Copy className="mr-2 h-4 w-4" />
                          Duplicar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash className="mr-2 h-4 w-4" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <div className="p-4">
                  {plantilla.descripcion && (
                    <p className="mb-4 text-sm text-gray-600 line-clamp-2">
                      {plantilla.descripcion}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4 text-gray-400" />
                      {plantilla.duracionEstimadaDias
                        ? `${plantilla.duracionEstimadaDias} días`
                        : "Sin definir"}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <DollarSign className="h-4 w-4 text-gray-400" />
                      {formatCurrency(plantilla.presupuestoEstimado)}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FileText className="h-4 w-4 text-gray-400" />
                      {plantilla.actividadesCount} actividades
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="h-4 w-4 text-gray-400" />
                      Usada {plantilla.usada} veces
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t pt-4">
                    <div className="flex items-center gap-2">
                      {plantilla.publica ? (
                        <>
                          <Globe className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-600">Pública</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-500">Privada</span>
                        </>
                      )}
                    </div>
                    <Button variant="outline" size="sm">
                      Usar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredPlantillas.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <FileText className="mb-4 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">No se encontraron plantillas</p>
            <PermissionGate permission="configuracion.editar">
              <Button variant="link" className="mt-2">
                Crear primera plantilla
              </Button>
            </PermissionGate>
          </div>
        )}
      </div>
    </ProtectedTenantPage>
  );
}
