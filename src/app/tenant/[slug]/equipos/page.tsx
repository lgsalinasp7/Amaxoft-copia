/**
 * Equipos Scrum
 *
 * Gestión de equipos de proyecto con roles Scrum.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, Users, User } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

interface Equipo {
  id: string;
  nombre: string;
  descripcion: string | null;
  tipoEquipo: string;
  proyecto: {
    id: string;
    nombre: string;
  };
  miembros: Array<{
    id: string;
    rolScrum: string;
    dedicacion: number;
    usuario: {
      id: string;
      nombre: string;
      email: string;
    };
  }>;
}

export default function EquiposPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";

  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadEquipos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const loadEquipos = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/tenant/${slug}/equipos`);
      if (response.ok) {
        const data = await response.json();
        setEquipos(data.data || []);
      } else {
        setEquipos([]);
      }
    } catch (error) {
      console.error("Error loading equipos:", error);
      setEquipos([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  return (
    <ProtectedTenantPage permission="equipos.ver" pageTitle="Equipos">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Equipos Scrum</h1>
            <p className="text-gray-500">Gestión de equipos de proyecto</p>
          </div>
          <PermissionGate permission="equipos.crear">
            <Button onClick={() => router.push(`/tenant/${slug}/equipos/nuevo`)}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Equipo
            </Button>
          </PermissionGate>
        </div>

        {equipos.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Users className="mb-4 h-12 w-12 text-gray-300" />
              <p className="mb-2 text-gray-500">No hay equipos creados</p>
              <PermissionGate permission="equipos.crear">
                <Button
                  variant="outline"
                  onClick={() => router.push(`/tenant/${slug}/equipos/nuevo`)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Crear primer equipo
                </Button>
              </PermissionGate>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {equipos.map((equipo) => (
              <Card
                key={equipo.id}
                className="cursor-pointer transition-shadow hover:shadow-md"
                onClick={() => router.push(`/tenant/${slug}/equipos/${equipo.id}`)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{equipo.nombre}</CardTitle>
                      <p className="text-sm text-gray-500 mt-1">{equipo.proyecto.nombre}</p>
                    </div>
                    <Badge variant="outline">{equipo.tipoEquipo}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {equipo.descripcion && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{equipo.descripcion}</p>
                  )}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Users className="h-4 w-4" />
                      <span>{equipo.miembros.length} miembros</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {equipo.miembros.slice(0, 3).map((miembro) => (
                        <Badge key={miembro.id} variant="secondary" className="text-xs">
                          {miembro.usuario.nombre} ({miembro.rolScrum})
                        </Badge>
                      ))}
                      {equipo.miembros.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{equipo.miembros.length - 3} más
                        </Badge>
                      )}
                    </div>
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
