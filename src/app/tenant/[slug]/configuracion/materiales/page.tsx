/**
 * Página de Gestión de Recursos Materiales del Tenant
 *
 * Permite gestionar el inventario de materiales.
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
  AlertTriangle,
  Package,
  DollarSign,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

interface RecursoMaterial {
  id: string;
  nombre: string;
  descripcion: string | null;
  codigo: string | null;
  cantidad: number;
  unidadMedida: string;
  cantidadMinima: number;
  costoUnitario: number | null;
  categoria: string | null;
  activo: boolean;
}

export default function MaterialesPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  const [materiales, setMateriales] = useState<RecursoMaterial[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaFilter, setCategoriaFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // TODO: Cargar datos reales desde la API
    setTimeout(() => {
      setMateriales([
        {
          id: "m1",
          nombre: "Laptop Dell Inspiron",
          descripcion: "Laptop para desarrollo",
          codigo: "EQ-001",
          cantidad: 5,
          unidadMedida: "UND",
          cantidadMinima: 2,
          costoUnitario: 3500000,
          categoria: "Equipos",
          activo: true,
        },
        {
          id: "m2",
          nombre: "Monitor 27 pulgadas",
          descripcion: "Monitor para estaciones de trabajo",
          codigo: "EQ-002",
          cantidad: 8,
          unidadMedida: "UND",
          cantidadMinima: 3,
          costoUnitario: 1200000,
          categoria: "Equipos",
          activo: true,
        },
        {
          id: "m3",
          nombre: "Cable de Red Cat6",
          descripcion: "Cable de red categoría 6",
          codigo: "MAT-001",
          cantidad: 150,
          unidadMedida: "MTS",
          cantidadMinima: 50,
          costoUnitario: 3500,
          categoria: "Materiales",
          activo: true,
        },
        {
          id: "m4",
          nombre: "Licencia Microsoft 365",
          descripcion: "Licencia anual por usuario",
          codigo: "LIC-001",
          cantidad: 1,
          unidadMedida: "UND",
          cantidadMinima: 5,
          costoUnitario: 450000,
          categoria: "Licencias",
          activo: true,
        },
        {
          id: "m5",
          nombre: "Resma de Papel",
          descripcion: "Papel tamaño carta",
          codigo: "MAT-002",
          cantidad: 20,
          unidadMedida: "UND",
          cantidadMinima: 10,
          costoUnitario: 15000,
          categoria: "Papelería",
          activo: true,
        },
      ]);
      setIsLoading(false);
    }, 500);
  }, [slug]);

  const categorias = [...new Set(materiales.map((m) => m.categoria).filter(Boolean))];

  const filteredMateriales = materiales.filter((m) => {
    const matchSearch =
      m.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.codigo?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategoria = categoriaFilter === "all" || m.categoria === categoriaFilter;
    return matchSearch && matchCategoria;
  });

  const materialesBajoStock = materiales.filter((m) => m.cantidad < m.cantidadMinima);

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
    <ProtectedTenantPage permission="configuracion.editar" pageTitle="Recursos Materiales">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Recursos Materiales</h1>
            <p className="text-gray-500">Administra el inventario de materiales y equipos</p>
          </div>
          <PermissionGate permission="configuracion.editar">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Material
            </Button>
          </PermissionGate>
        </div>

        {/* Alerta de bajo stock */}
        {materialesBajoStock.length > 0 && (
          <div className="flex items-center gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <div>
              <p className="font-medium text-yellow-800">
                {materialesBajoStock.length} material(es) con bajo stock
              </p>
              <p className="text-sm text-yellow-700">
                {materialesBajoStock.map((m) => m.nombre).join(", ")}
              </p>
            </div>
          </div>
        )}

        {/* Estadísticas */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <Package className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{materiales.length}</p>
                <p className="text-sm text-gray-500">Total materiales</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-full bg-green-100 p-2">
                <Package className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">
                  {materiales.filter((m) => m.cantidad >= m.cantidadMinima).length}
                </p>
                <p className="text-sm text-gray-500">Stock OK</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-full bg-yellow-100 p-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">{materialesBajoStock.length}</p>
                <p className="text-sm text-gray-500">Bajo stock</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <DollarSign className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-lg font-bold">
                  {formatCurrency(
                    materiales.reduce((sum, m) => sum + (m.costoUnitario || 0) * m.cantidad, 0)
                  )}
                </p>
                <p className="text-sm text-gray-500">Valor inventario</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filtros */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              type="search"
              placeholder="Buscar por nombre o código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={categoriaFilter} onValueChange={setCategoriaFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {categorias.map((cat) => (
                <SelectItem key={cat} value={cat!}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tabla de materiales */}
        <div className="rounded-lg border bg-white">
          <table className="w-full">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Material</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Código</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Categoría</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Stock</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                  Costo Unit.
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                  Valor Total
                </th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredMateriales.map((material) => {
                const bajoStock = material.cantidad < material.cantidadMinima;

                return (
                  <tr key={material.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900">{material.nombre}</p>
                        {material.descripcion && (
                          <p className="text-sm text-gray-500">{material.descripcion}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{material.codigo || "-"}</td>
                    <td className="px-4 py-3">
                      {material.categoria && (
                        <Badge variant="secondary">{material.categoria}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-medium ${bajoStock ? "text-red-600" : "text-gray-900"}`}
                        >
                          {material.cantidad} {material.unidadMedida}
                        </span>
                        {bajoStock && <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                      </div>
                      <p className="text-xs text-gray-500">Mín: {material.cantidadMinima}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatCurrency(material.costoUnitario)}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {formatCurrency((material.costoUnitario || 0) * material.cantidad)}
                    </td>
                    <td className="px-4 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Package className="mr-2 h-4 w-4" />
                            Ajustar Stock
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash className="mr-2 h-4 w-4" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredMateriales.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <Package className="mb-4 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">No se encontraron materiales</p>
          </div>
        )}
      </div>
    </ProtectedTenantPage>
  );
}
