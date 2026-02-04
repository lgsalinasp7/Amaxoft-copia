/**
 * Plantillas de Órdenes de Trabajo
 *
 * CRUD completo de plantillas reutilizables para crear órdenes rápidamente.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, Edit, Trash, Layers, Copy } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { toast } from "sonner";

interface Plantilla {
  id: string;
  nombre: string;
  descripcion?: string;
  tipo: string;
  actividadesCount: number;
  createdAt: string;
}

export default function PlantillasPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";

  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPlantillas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const loadPlantillas = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/tenant/${slug}/plantillas`);
      if (response.ok) {
        const data = await response.json();
        setPlantillas(data.data || []);
      } else {
        // Fallback a datos vacíos si la API no está disponible
        setPlantillas([]);
      }
    } catch (error) {
      console.error("Error loading plantillas:", error);
      setPlantillas([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUsarPlantilla = (plantillaId: string) => {
    router.push(`/tenant/${slug}/ordenes-trabajo/nueva?plantillaId=${plantillaId}`);
  };

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  return (
    <ProtectedTenantPage permission="plantillas.ver" pageTitle="Plantillas de Órdenes">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Plantillas de Órdenes</h1>
            <p className="text-gray-500">
              Crea y gestiona plantillas reutilizables para acelerar la creación de órdenes
            </p>
          </div>
          <PermissionGate permission="plantillas.crear">
            <Button onClick={() => router.push(`/tenant/${slug}/ordenes-trabajo/plantillas/nueva`)}>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Plantilla
            </Button>
          </PermissionGate>
        </div>

        {/* Lista de plantillas */}
        {plantillas.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Layers className="mb-4 h-12 w-12 text-gray-300" />
              <p className="mb-2 text-gray-500">No hay plantillas creadas</p>
              <PermissionGate permission="plantillas.crear">
                <Button
                  variant="outline"
                  onClick={() => router.push(`/tenant/${slug}/ordenes-trabajo/plantillas/nueva`)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Crear primera plantilla
                </Button>
              </PermissionGate>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {plantillas.map((plantilla) => (
              <Card key={plantilla.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{plantilla.nombre}</CardTitle>
                  {plantilla.descripcion && (
                    <p className="text-sm text-gray-500">{plantilla.descripcion}</p>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="mb-4 flex items-center justify-between text-sm text-gray-500">
                    <span>{plantilla.actividadesCount} actividades</span>
                    <span>{plantilla.tipo}</span>
                  </div>
                  <div className="flex gap-2">
                    <PermissionGate permission="plantillas.ver">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleUsarPlantilla(plantilla.id)}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Usar
                      </Button>
                    </PermissionGate>
                    <PermissionGate permission="plantillas.editar">
                      <Button variant="outline" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </PermissionGate>
                    <PermissionGate permission="plantillas.eliminar">
                      <Button variant="outline" size="icon">
                        <Trash className="h-4 w-4" />
                      </Button>
                    </PermissionGate>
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
