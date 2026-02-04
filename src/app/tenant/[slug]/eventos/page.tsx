/**
 * Eventos Scrum
 *
 * Calendario y gestión de eventos Scrum (Planning, Daily, Review, Retrospective).
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, Calendar, Clock } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

interface Evento {
  id: string;
  tipo: string;
  titulo: string;
  descripcion: string | null;
  fecha: string;
  horaInicio: string | null;
  horaFin: string | null;
  ubicacion: string | null;
  proyecto: {
    id: string;
    nombre: string;
  };
  sprint: {
    id: string;
    numero: number;
    nombre: string;
  } | null;
}

export default function EventosPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";

  const [eventos, setEventos] = useState<Evento[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadEventos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const loadEventos = async () => {
    try {
      setIsLoading(true);
      // Obtener eventos del mes actual
      const hoy = new Date();
      const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      const finMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);

      const params = new URLSearchParams();
      params.append("fechaDesde", inicioMes.toISOString());
      params.append("fechaHasta", finMes.toISOString());

      const response = await fetch(`/api/tenant/${slug}/eventos?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setEventos(data.data || []);
      } else {
        setEventos([]);
      }
    } catch (error) {
      console.error("Error loading eventos:", error);
      setEventos([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case "PLANNING":
        return "bg-blue-100 text-blue-700";
      case "DAILY":
        return "bg-green-100 text-green-700";
      case "REVIEW":
        return "bg-purple-100 text-purple-700";
      case "RETROSPECTIVE":
        return "bg-orange-100 text-orange-700";
      case "REFINEMENT":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getTipoLabel = (tipo: string) => {
    switch (tipo) {
      case "PLANNING":
        return "Planning";
      case "DAILY":
        return "Daily";
      case "REVIEW":
        return "Review";
      case "RETROSPECTIVE":
        return "Retrospectiva";
      case "REFINEMENT":
        return "Refinement";
      default:
        return tipo;
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  // Agrupar eventos por fecha
  const eventosPorFecha = eventos.reduce(
    (acc, evento) => {
      const fecha = new Date(evento.fecha).toLocaleDateString("es-ES", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      if (!acc[fecha]) acc[fecha] = [];
      acc[fecha].push(evento);
      return acc;
    },
    {} as Record<string, Evento[]>
  );

  return (
    <ProtectedTenantPage permission="eventos.ver" pageTitle="Eventos Scrum">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Eventos Scrum</h1>
            <p className="text-gray-500">Calendario y gestión de eventos Scrum</p>
          </div>
          <PermissionGate permission="eventos.crear">
            <Button onClick={() => router.push(`/tenant/${slug}/eventos/nuevo`)}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Evento
            </Button>
          </PermissionGate>
        </div>

        {eventos.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="mb-4 h-12 w-12 text-gray-300" />
              <p className="mb-2 text-gray-500">No hay eventos programados</p>
              <PermissionGate permission="eventos.crear">
                <Button
                  variant="outline"
                  onClick={() => router.push(`/tenant/${slug}/eventos/nuevo`)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Crear primer evento
                </Button>
              </PermissionGate>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {Object.entries(eventosPorFecha).map(([fecha, eventosFecha]) => (
              <div key={fecha}>
                <h2 className="text-lg font-semibold text-gray-900 mb-3 capitalize">{fecha}</h2>
                <div className="space-y-2">
                  {eventosFecha.map((evento) => (
                    <Card
                      key={evento.id}
                      className="cursor-pointer transition-shadow hover:shadow-md"
                      onClick={() => router.push(`/tenant/${slug}/eventos/${evento.id}`)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={getTipoColor(evento.tipo)}>
                                {getTipoLabel(evento.tipo)}
                              </Badge>
                              <h3 className="font-semibold text-gray-900">{evento.titulo}</h3>
                            </div>
                            {evento.descripcion && (
                              <p className="text-sm text-gray-600 mb-2">{evento.descripcion}</p>
                            )}
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              {evento.horaInicio && (
                                <div className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  <span>
                                    {evento.horaInicio}
                                    {evento.horaFin && ` - ${evento.horaFin}`}
                                  </span>
                                </div>
                              )}
                              <span>{evento.proyecto.nombre}</span>
                              {evento.sprint && (
                                <Badge variant="secondary" className="text-xs">
                                  Sprint {evento.sprint.numero}
                                </Badge>
                              )}
                              {evento.ubicacion && <span>📍 {evento.ubicacion}</span>}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedTenantPage>
  );
}
