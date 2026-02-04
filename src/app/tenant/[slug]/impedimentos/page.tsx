/**
 * Impedimentos
 *
 * Gestión de bloqueos e impedimentos de los proyectos.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, AlertTriangle, CheckCircle } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

interface Impedimento {
  id: string;
  titulo: string;
  descripcion: string | null;
  impacto: string;
  resuelto: boolean;
  proyecto: {
    id: string;
    nombre: string;
  };
  sprint: {
    id: string;
    numero: number;
    nombre: string;
  } | null;
  asignadoA: {
    id: string;
    nombre: string;
    email: string;
  } | null;
  createdAt: string;
}

export default function ImpedimentosPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";

  const [impedimentos, setImpedimentos] = useState<Impedimento[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filtroResuelto, setFiltroResuelto] = useState<string>("false");

  useEffect(() => {
    loadImpedimentos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, filtroResuelto]);

  const loadImpedimentos = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (filtroResuelto !== "all") params.append("resuelto", filtroResuelto);

      const response = await fetch(`/api/tenant/${slug}/impedimentos?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setImpedimentos(data.data || []);
      } else {
        setImpedimentos([]);
      }
    } catch (error) {
      console.error("Error loading impedimentos:", error);
      setImpedimentos([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  const impedimentosActivos = impedimentos.filter((i) => !i.resuelto);
  const impedimentosResueltos = impedimentos.filter((i) => i.resuelto);

  return (
    <ProtectedTenantPage permission="impedimentos.ver" pageTitle="Impedimentos">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Impedimentos</h1>
            <p className="text-gray-500">Gestión de bloqueos e impedimentos</p>
          </div>
          <PermissionGate permission="impedimentos.crear">
            <Button onClick={() => router.push(`/tenant/${slug}/impedimentos/nuevo`)}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Impedimento
            </Button>
          </PermissionGate>
        </div>

        {/* Filtros */}
        <div className="flex gap-2">
          <Button
            variant={filtroResuelto === "false" ? "default" : "outline"}
            size="sm"
            onClick={() => setFiltroResuelto("false")}
          >
            Activos ({impedimentosActivos.length})
          </Button>
          <Button
            variant={filtroResuelto === "true" ? "default" : "outline"}
            size="sm"
            onClick={() => setFiltroResuelto("true")}
          >
            Resueltos ({impedimentosResueltos.length})
          </Button>
          <Button
            variant={filtroResuelto === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFiltroResuelto("all")}
          >
            Todos
          </Button>
        </div>

        {impedimentos.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertTriangle className="mb-4 h-12 w-12 text-gray-300" />
              <p className="mb-2 text-gray-500">No hay impedimentos registrados</p>
              <PermissionGate permission="impedimentos.crear">
                <Button
                  variant="outline"
                  onClick={() => router.push(`/tenant/${slug}/impedimentos/nuevo`)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Crear primer impedimento
                </Button>
              </PermissionGate>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {impedimentos.map((impedimento) => (
              <Card
                key={impedimento.id}
                className={`cursor-pointer transition-shadow hover:shadow-md ${
                  impedimento.resuelto ? "opacity-60" : ""
                }`}
                onClick={() => router.push(`/tenant/${slug}/impedimentos/${impedimento.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {impedimento.resuelto ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <AlertTriangle className="h-5 w-5 text-red-600" />
                        )}
                        <h3 className="font-semibold text-gray-900">{impedimento.titulo}</h3>
                        <Badge
                          className={
                            impedimento.impacto === "ALTO"
                              ? "bg-red-100 text-red-700"
                              : impedimento.impacto === "MEDIO"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-yellow-100 text-yellow-700"
                          }
                        >
                          {impedimento.impacto}
                        </Badge>
                        {impedimento.resuelto && (
                          <Badge variant="outline" className="bg-green-100 text-green-700">
                            Resuelto
                          </Badge>
                        )}
                      </div>
                      {impedimento.descripcion && (
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {impedimento.descripcion}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>{impedimento.proyecto.nombre}</span>
                        {impedimento.sprint && (
                          <Badge variant="secondary" className="text-xs">
                            Sprint {impedimento.sprint.numero}
                          </Badge>
                        )}
                        {impedimento.asignadoA && (
                          <span>Asignado a: {impedimento.asignadoA.nombre}</span>
                        )}
                      </div>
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
