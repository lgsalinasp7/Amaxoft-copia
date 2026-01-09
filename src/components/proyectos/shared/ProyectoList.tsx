"use client";

/**
 * Lista de Proyectos
 * Muestra los proyectos en grid o lista con filtros
 */

import { useState } from "react";
import { ProyectoCard } from "./ProyectoCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Plus, LayoutGrid, List, Filter } from "lucide-react";

interface Proyecto {
  id: string;
  codigo: string;
  nombre: string;
  descripcion?: string;
  metodoGestion: "SENCILLO" | "SCRUM";
  estado: string;
  prioridad: string;
  porcentajeAvance: number;
  fechaInicio?: string;
  fechaFinEstimada?: string;
  clienteNombre?: string;
  sprintsTotal?: number;
  sprintActual?: number;
}

interface ProyectoListProps {
  proyectos: Proyecto[];
  onSelect?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onCreateNew?: () => void;
  isLoading?: boolean;
}

export function ProyectoList({
  proyectos,
  onSelect,
  onEdit,
  onDelete,
  onCreateNew,
  isLoading,
}: ProyectoListProps) {
  const [search, setSearch] = useState("");
  const [metodoFilter, setMetodoFilter] = useState<string>("todos");
  const [estadoFilter, setEstadoFilter] = useState<string>("todos");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Filtrar proyectos
  const filteredProyectos = proyectos.filter((p) => {
    const matchesSearch =
      search === "" ||
      p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      p.codigo.toLowerCase().includes(search.toLowerCase()) ||
      p.clienteNombre?.toLowerCase().includes(search.toLowerCase());

    const matchesMetodo =
      metodoFilter === "todos" || p.metodoGestion === metodoFilter;

    const matchesEstado =
      estadoFilter === "todos" || p.estado === estadoFilter;

    return matchesSearch && matchesMetodo && matchesEstado;
  });

  // Estadísticas rápidas
  const stats = {
    total: proyectos.length,
    sencillos: proyectos.filter((p) => p.metodoGestion === "SENCILLO").length,
    scrum: proyectos.filter((p) => p.metodoGestion === "SCRUM").length,
    activos: proyectos.filter((p) => p.estado === "EN_PROGRESO").length,
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header con stats */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Proyectos</h2>
          <p className="text-muted-foreground">
            {stats.total} proyectos ({stats.activos} activos)
          </p>
        </div>
        <Button onClick={onCreateNew} className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo Proyecto
        </Button>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre, código o cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={metodoFilter} onValueChange={setMetodoFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Modo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los modos</SelectItem>
              <SelectItem value="SENCILLO">Sencillo</SelectItem>
              <SelectItem value="SCRUM">Scrum</SelectItem>
            </SelectContent>
          </Select>
          <Select value={estadoFilter} onValueChange={setEstadoFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los estados</SelectItem>
              <SelectItem value="PLANIFICACION">Planificación</SelectItem>
              <SelectItem value="EN_PROGRESO">En Progreso</SelectItem>
              <SelectItem value="EN_PAUSA">En Pausa</SelectItem>
              <SelectItem value="COMPLETADO">Completado</SelectItem>
              <SelectItem value="CANCELADO">Cancelado</SelectItem>
            </SelectContent>
          </Select>
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "grid" | "list")}>
            <TabsList>
              <TabsTrigger value="grid" className="px-2">
                <LayoutGrid className="h-4 w-4" />
              </TabsTrigger>
              <TabsTrigger value="list" className="px-2">
                <List className="h-4 w-4" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Tabs rápidos por modo */}
      <Tabs defaultValue="todos" className="w-full">
        <TabsList>
          <TabsTrigger value="todos" onClick={() => setMetodoFilter("todos")}>
            Todos ({stats.total})
          </TabsTrigger>
          <TabsTrigger value="sencillo" onClick={() => setMetodoFilter("SENCILLO")}>
            Sencillo ({stats.sencillos})
          </TabsTrigger>
          <TabsTrigger value="scrum" onClick={() => setMetodoFilter("SCRUM")}>
            Scrum ({stats.scrum})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Grid de proyectos */}
      {filteredProyectos.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No se encontraron proyectos</p>
          {search && (
            <Button variant="link" onClick={() => setSearch("")}>
              Limpiar búsqueda
            </Button>
          )}
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              : "space-y-4"
          }
        >
          {filteredProyectos.map((proyecto) => (
            <ProyectoCard
              key={proyecto.id}
              proyecto={proyecto}
              onSelect={onSelect}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
