/**
 * Product Backlog
 *
 * Lista y gestión de Product Backlog Items para todos los proyectos.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, Search, Filter, ListTodo, Grid3x3 } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { toast } from "sonner";

interface BacklogItem {
  id: string;
  titulo: string;
  descripcion: string | null;
  tipo: string;
  prioridad: string;
  storyPoints: number | null;
  estado: string;
  proyecto: {
    id: string;
    nombre: string;
  };
  sprintActual: {
    id: string;
    numero: number;
    nombre: string;
  } | null;
}

export default function BacklogPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";

  const [items, setItems] = useState<BacklogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroProyecto, setFiltroProyecto] = useState<string>("all");
  const [filtroEstado, setFiltroEstado] = useState<string>("all");
  const [filtroPrioridad, setFiltroPrioridad] = useState<string>("all");

  useEffect(() => {
    loadBacklogItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const loadBacklogItems = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (filtroProyecto !== "all") params.append("proyectoId", filtroProyecto);
      if (filtroEstado !== "all") params.append("estado", filtroEstado);
      if (filtroPrioridad !== "all") params.append("prioridad", filtroPrioridad);

      const response = await fetch(`/api/tenant/${slug}/backlog?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setItems(data.data || []);
      } else {
        setItems([]);
      }
    } catch (error) {
      console.error("Error loading backlog items:", error);
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredItems = items.filter((item) =>
    item.titulo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  return (
    <ProtectedTenantPage permission="backlog.ver" pageTitle="Product Backlog">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Product Backlog</h1>
            <p className="text-gray-500">Gestión de historias de usuario y items del backlog</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push(`/tenant/${slug}/backlog/kanban`)}>
              <Grid3x3 className="mr-2 h-4 w-4" />
              Vista Kanban
            </Button>
            <PermissionGate permission="backlog.crear">
              <Button onClick={() => router.push(`/tenant/${slug}/backlog/nuevo`)}>
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Item
              </Button>
            </PermissionGate>
          </div>
        </div>

        {/* Filtros */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Buscar items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filtroEstado} onValueChange={setFiltroEstado}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="NUEVO">Nuevo</SelectItem>
                  <SelectItem value="EN_SPRINT">En Sprint</SelectItem>
                  <SelectItem value="COMPLETADO">Completado</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filtroPrioridad} onValueChange={setFiltroPrioridad}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Prioridad" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="MUST_HAVE">Must Have</SelectItem>
                  <SelectItem value="SHOULD_HAVE">Should Have</SelectItem>
                  <SelectItem value="COULD_HAVE">Could Have</SelectItem>
                  <SelectItem value="WONT_HAVE">Won&apos;t Have</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Lista de items */}
        {filteredItems.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <ListTodo className="mb-4 h-12 w-12 text-gray-300" />
              <p className="mb-2 text-gray-500">No hay items en el backlog</p>
              <PermissionGate permission="backlog.crear">
                <Button
                  variant="outline"
                  onClick={() => router.push(`/tenant/${slug}/backlog/nuevo`)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Crear primer item
                </Button>
              </PermissionGate>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <Card
                key={item.id}
                className="cursor-pointer transition-shadow hover:shadow-md"
                onClick={() => router.push(`/tenant/${slug}/backlog/${item.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{item.titulo}</h3>
                        <Badge variant="outline">{item.tipo}</Badge>
                        <Badge
                          className={
                            item.prioridad === "MUST_HAVE"
                              ? "bg-red-100 text-red-700"
                              : item.prioridad === "SHOULD_HAVE"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-gray-100 text-gray-700"
                          }
                        >
                          {item.prioridad}
                        </Badge>
                      </div>
                      {item.descripcion && (
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {item.descripcion}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>{item.proyecto.nombre}</span>
                        {item.storyPoints && (
                          <span className="font-medium">{item.storyPoints} SP</span>
                        )}
                        {item.sprintActual && (
                          <Badge variant="secondary" className="text-xs">
                            Sprint {item.sprintActual.numero}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Badge
                      className={
                        item.estado === "COMPLETADO"
                          ? "bg-green-100 text-green-700"
                          : item.estado === "EN_SPRINT"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-700"
                      }
                    >
                      {item.estado}
                    </Badge>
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
