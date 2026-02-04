/**
 * Lista de Sprints
 *
 * Vista de todos los sprints de todos los proyectos.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, Timer, Calendar } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

interface Sprint {
  id: string;
  numero: number;
  nombre: string;
  objetivo: string | null;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
  velocidadPlanificada: number | null;
  velocidadReal: number | null;
  proyecto: {
    id: string;
    nombre: string;
  };
}

export default function SprintsPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";

  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSprints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const loadSprints = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/tenant/${slug}/sprints`);
      if (response.ok) {
        const data = await response.json();
        setSprints(data.data || []);
      } else {
        setSprints([]);
      }
    } catch (error) {
      console.error("Error loading sprints:", error);
      setSprints([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  return (
    <ProtectedTenantPage permission="sprints.ver" pageTitle="Sprints">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Sprints</h1>
            <p className="text-gray-500">Gestión de sprints de todos los proyectos</p>
          </div>
          <PermissionGate permission="sprints.crear">
            <Button onClick={() => router.push(`/tenant/${slug}/sprints/nuevo`)}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Sprint
            </Button>
          </PermissionGate>
        </div>

        {sprints.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Timer className="mb-4 h-12 w-12 text-gray-300" />
              <p className="text-gray-500">No hay sprints creados</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sprints.map((sprint) => {
              const fechaFin = new Date(sprint.fechaFin);
              const hoy = new Date();
              const diasRestantes = Math.max(
                0,
                Math.ceil((fechaFin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24))
              );
              const porcentajeCompletado =
                sprint.velocidadPlanificada && sprint.velocidadPlanificada > 0
                  ? Math.round(((sprint.velocidadReal || 0) / sprint.velocidadPlanificada) * 100)
                  : 0;

              return (
                <Card
                  key={sprint.id}
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => router.push(`/tenant/${slug}/sprints/${sprint.id}`)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{sprint.nombre}</CardTitle>
                        <p className="text-sm text-gray-500 mt-1">{sprint.proyecto.nombre}</p>
                      </div>
                      <Badge
                        className={
                          sprint.estado === "EN_PROGRESO"
                            ? "bg-blue-100 text-blue-700"
                            : sprint.estado === "COMPLETADO"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                        }
                      >
                        {sprint.estado}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {sprint.objetivo && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{sprint.objetivo}</p>
                    )}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Días restantes</span>
                        <span className="font-medium">{diasRestantes}</span>
                      </div>
                      {sprint.velocidadPlanificada && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">Velocidad</span>
                          <span className="font-medium">
                            {sprint.velocidadReal || 0}/{sprint.velocidadPlanificada} SP
                          </span>
                        </div>
                      )}
                      <div className="mt-3">
                        <div className="mb-1 flex items-center justify-between text-xs text-gray-500">
                          <span>Progreso</span>
                          <span>{porcentajeCompletado}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${Math.min(porcentajeCompletado, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedTenantPage>
  );
}
