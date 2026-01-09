"use client";

/**
 * Product Backlog List (Modo Scrum)
 * Lista priorizada de items del backlog
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  GripVertical,
  Plus,
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BacklogItem {
  id: string;
  titulo: string;
  descripcion?: string;
  tipo: "USER_STORY" | "BUG" | "TECHNICAL_DEBT" | "SPIKE" | "TASK" | "EPIC";
  prioridad: "MUST_HAVE" | "SHOULD_HAVE" | "COULD_HAVE" | "WONT_HAVE" | "ALTA" | "MEDIA" | "BAJA";
  estado: "NUEVO" | "REFINADO" | "LISTO" | "EN_SPRINT" | "COMPLETADO" | "CANCELADO";
  storyPoints?: number;
  etiquetas?: string[];
  orden: number;
}

interface ProductBacklogListProps {
  items: BacklogItem[];
  onAddItem?: () => void;
  onEditItem?: (id: string) => void;
  onReorder?: (items: { id: string; orden: number }[]) => void;
}

const tipoColors: Record<string, string> = {
  USER_STORY: "bg-blue-100 text-blue-800",
  BUG: "bg-red-100 text-red-800",
  TECHNICAL_DEBT: "bg-orange-100 text-orange-800",
  SPIKE: "bg-purple-100 text-purple-800",
  TASK: "bg-slate-100 text-slate-800",
  EPIC: "bg-indigo-100 text-indigo-800",
};

const prioridadColors: Record<string, string> = {
  MUST_HAVE: "bg-red-500 text-white",
  SHOULD_HAVE: "bg-orange-500 text-white",
  COULD_HAVE: "bg-yellow-500 text-black",
  WONT_HAVE: "bg-slate-400 text-white",
  ALTA: "bg-red-100 text-red-800",
  MEDIA: "bg-yellow-100 text-yellow-800",
  BAJA: "bg-green-100 text-green-800",
};

const estadoColors: Record<string, string> = {
  NUEVO: "border-slate-400",
  REFINADO: "border-blue-400",
  LISTO: "border-green-400",
  EN_SPRINT: "border-purple-400",
  COMPLETADO: "border-green-600",
  CANCELADO: "border-red-400",
};

function BacklogItemRow({
  item,
  onEdit,
}: {
  item: BacklogItem;
  onEdit?: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card
      className={cn(
        "border-l-4 cursor-pointer hover:shadow-sm transition-shadow",
        estadoColors[item.estado]
      )}
      onClick={onEdit}
    >
      <CardContent className="p-3">
        <div className="flex items-start gap-3">
          {/* Drag handle */}
          <div className="cursor-grab text-muted-foreground hover:text-foreground">
            <GripVertical className="h-5 w-5" />
          </div>

          {/* Contenido principal */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={cn("text-xs", tipoColors[item.tipo])}>
                {item.tipo.replace("_", " ")}
              </Badge>
              <Badge className={cn("text-xs", prioridadColors[item.prioridad])}>
                {item.prioridad.replace("_", " ")}
              </Badge>
              {item.storyPoints && (
                <Badge variant="outline" className="text-xs font-mono">
                  {item.storyPoints} SP
                </Badge>
              )}
            </div>
            <h4 className="font-medium mt-1 truncate">{item.titulo}</h4>

            {/* Descripción expandible */}
            {item.descripcion && expanded && (
              <p className="text-sm text-muted-foreground mt-2">
                {item.descripcion}
              </p>
            )}

            {/* Etiquetas */}
            {item.etiquetas && item.etiquetas.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {item.etiquetas.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Estado */}
          <Badge variant="outline" className="text-xs shrink-0">
            {item.estado}
          </Badge>

          {/* Expand toggle */}
          {item.descripcion && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
            >
              {expanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ProductBacklogList({
  items,
  onAddItem,
  onEditItem,
  onReorder,
}: ProductBacklogListProps) {
  const [search, setSearch] = useState("");
  const [tipoFilter, setTipoFilter] = useState<string>("todos");
  const [estadoFilter, setEstadoFilter] = useState<string>("todos");

  // Filtrar items
  const filteredItems = items
    .filter((item) => {
      const matchesSearch =
        search === "" ||
        item.titulo.toLowerCase().includes(search.toLowerCase());
      const matchesTipo = tipoFilter === "todos" || item.tipo === tipoFilter;
      const matchesEstado = estadoFilter === "todos" || item.estado === estadoFilter;
      return matchesSearch && matchesTipo && matchesEstado;
    })
    .sort((a, b) => a.orden - b.orden);

  // Métricas
  const totalSP = items.reduce((sum, item) => sum + (item.storyPoints || 0), 0);
  const itemsListos = items.filter((i) => i.estado === "LISTO").length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h3 className="font-bold text-lg">Product Backlog</h3>
          <p className="text-sm text-muted-foreground">
            {items.length} items • {totalSP} Story Points • {itemsListos} listos para sprint
          </p>
        </div>
        <Button onClick={onAddItem} className="gap-2">
          <Plus className="h-4 w-4" />
          Agregar Item
        </Button>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar en backlog..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={tipoFilter} onValueChange={setTipoFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los tipos</SelectItem>
            <SelectItem value="USER_STORY">Historia</SelectItem>
            <SelectItem value="BUG">Bug</SelectItem>
            <SelectItem value="TECHNICAL_DEBT">Deuda Técnica</SelectItem>
            <SelectItem value="SPIKE">Spike</SelectItem>
            <SelectItem value="TASK">Tarea</SelectItem>
            <SelectItem value="EPIC">Epic</SelectItem>
          </SelectContent>
        </Select>
        <Select value={estadoFilter} onValueChange={setEstadoFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            <SelectItem value="NUEVO">Nuevo</SelectItem>
            <SelectItem value="REFINADO">Refinado</SelectItem>
            <SelectItem value="LISTO">Listo</SelectItem>
            <SelectItem value="EN_SPRINT">En Sprint</SelectItem>
            <SelectItem value="COMPLETADO">Completado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista de items */}
      <div className="space-y-2">
        {filteredItems.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              {search || tipoFilter !== "todos" || estadoFilter !== "todos"
                ? "No se encontraron items con esos filtros"
                : "El backlog está vacío. Agrega el primer item."}
            </CardContent>
          </Card>
        ) : (
          filteredItems.map((item) => (
            <BacklogItemRow
              key={item.id}
              item={item}
              onEdit={() => onEditItem?.(item.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
