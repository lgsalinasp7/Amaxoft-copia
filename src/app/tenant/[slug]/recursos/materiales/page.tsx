/**
 * Página de Gestión de Recursos Materiales del Tenant
 *
 * Permite gestionar el inventario de materiales.
 * Movida desde /configuracion/materiales a /recursos/materiales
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
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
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
  precioUnitario: number | null;
  categoria: string | null;
}

export default function MaterialesPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  const [materiales, setMateriales] = useState<RecursoMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadMateriales();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const loadMateriales = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/tenant/${slug}/recursos-materiales`);
      if (response.ok) {
        const data = await response.json();
        setMateriales(data.data || []);
      } else {
        setMateriales([]);
      }
    } catch (error) {
      console.error("Error loading materiales:", error);
      setMateriales([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredMateriales = materiales.filter((material) =>
    material.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  return (
    <ProtectedTenantPage permission="recursos.materiales.ver" pageTitle="Materiales">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Recursos Materiales</h1>
            <p className="text-gray-500">Gestiona el inventario de materiales</p>
          </div>
          <PermissionGate permission="recursos.materiales.editar">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Material
            </Button>
          </PermissionGate>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            type="search"
            placeholder="Buscar materiales..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {filteredMateriales.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="mb-4 h-12 w-12 text-gray-300" />
              <p className="text-gray-500">No hay materiales registrados</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredMateriales.map((material) => (
              <Card key={material.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{material.nombre}</h3>
                      {material.codigo && (
                        <p className="text-sm text-gray-500">{material.codigo}</p>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <PermissionGate permission="recursos.materiales.editar">
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                        </PermissionGate>
                        <PermissionGate permission="recursos.materiales.editar">
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash className="mr-2 h-4 w-4" />
                            Eliminar
                          </DropdownMenuItem>
                        </PermissionGate>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  {material.descripcion && (
                    <p className="text-sm text-gray-600 mb-3">{material.descripcion}</p>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      {material.cantidad} {material.unidadMedida}
                    </span>
                    {material.cantidad < material.cantidadMinima && (
                      <Badge variant="destructive">
                        <AlertTriangle className="mr-1 h-3 w-3" />
                        Bajo stock
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </ProtectedTenantPage>
  );
}
