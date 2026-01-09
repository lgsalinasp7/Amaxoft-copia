"use client";

/**
 * Modal para crear/editar items del backlog (Modo Scrum)
 * Sigue el patrón de modales del proyecto (Dialog de Radix UI + sonner)
 */

import React, { useState, useEffect } from "react";
import { Save, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface BacklogItem {
  id: string;
  titulo: string;
  descripcion?: string;
  tipo: "USER_STORY" | "BUG" | "TECHNICAL_DEBT" | "SPIKE" | "TASK" | "EPIC";
  prioridad: "MUST_HAVE" | "SHOULD_HAVE" | "COULD_HAVE" | "WONT_HAVE";
  estado: "NUEVO" | "REFINADO" | "LISTO" | "EN_SPRINT" | "COMPLETADO" | "CANCELADO";
  storyPoints?: number;
  criteriosAceptacion?: string;
  etiquetas?: string[];
}

interface BacklogItemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: BacklogItem) => void;
  item?: BacklogItem | null;
  proyectoId: string;
  tenantSlug: string;
}

export function BacklogItemFormModal({
  isOpen,
  onClose,
  onSave,
  item,
  proyectoId,
  tenantSlug,
}: BacklogItemFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    tipo: "USER_STORY",
    prioridad: "SHOULD_HAVE",
    storyPoints: "",
    criteriosAceptacion: "",
    etiquetas: "",
  });

  // Reset form cuando se abre/cierra el modal
  useEffect(() => {
    if (isOpen) {
      if (item) {
        setFormData({
          titulo: item.titulo,
          descripcion: item.descripcion || "",
          tipo: item.tipo,
          prioridad: item.prioridad,
          storyPoints: item.storyPoints?.toString() || "",
          criteriosAceptacion: item.criteriosAceptacion || "",
          etiquetas: item.etiquetas?.join(", ") || "",
        });
      } else {
        setFormData({
          titulo: "",
          descripcion: "",
          tipo: "USER_STORY",
          prioridad: "SHOULD_HAVE",
          storyPoints: "",
          criteriosAceptacion: "",
          etiquetas: "",
        });
      }
    }
  }, [isOpen, item]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = item
        ? `/api/tenant/${tenantSlug}/proyectos/${proyectoId}/backlog/${item.id}`
        : `/api/tenant/${tenantSlug}/proyectos/${proyectoId}/backlog`;
      const method = item ? "PUT" : "POST";

      const payload = {
        titulo: formData.titulo,
        descripcion: formData.descripcion || undefined,
        tipo: formData.tipo,
        prioridad: formData.prioridad,
        storyPoints: formData.storyPoints ? parseInt(formData.storyPoints) : undefined,
        criteriosAceptacion: formData.criteriosAceptacion || undefined,
        etiquetas: formData.etiquetas
          ? formData.etiquetas
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : undefined,
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(item ? "Item actualizado" : "Item creado", {
          description: item
            ? "El item se actualizó correctamente."
            : "El item se agregó al backlog.",
        });
        onSave(data.data);
        onClose();
      } else {
        toast.error("Error al guardar", {
          description: data.error || "No se pudo guardar el item",
        });
      }
    } catch (error) {
      console.error("Error saving backlog item:", error);
      toast.error("Error al guardar", {
        description: "Ocurrió un error inesperado. Intenta nuevamente.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? "Editar Item" : "Nuevo Item del Backlog"}</DialogTitle>
          <DialogDescription>
            {item ? "Modifica la información del item" : "Agrega un nuevo item al Product Backlog"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="titulo">
              Título <span className="text-red-500">*</span>
            </Label>
            <Input
              id="titulo"
              name="titulo"
              value={formData.titulo}
              onChange={handleInputChange}
              placeholder="Como usuario quiero..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo</Label>
              <Select value={formData.tipo} onValueChange={(v) => handleSelectChange("tipo", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER_STORY">Historia de Usuario</SelectItem>
                  <SelectItem value="BUG">Bug</SelectItem>
                  <SelectItem value="TECHNICAL_DEBT">Deuda Técnica</SelectItem>
                  <SelectItem value="SPIKE">Spike</SelectItem>
                  <SelectItem value="TASK">Tarea</SelectItem>
                  <SelectItem value="EPIC">Epic</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prioridad">Prioridad (MoSCoW)</Label>
              <Select
                value={formData.prioridad}
                onValueChange={(v) => handleSelectChange("prioridad", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MUST_HAVE">Must Have</SelectItem>
                  <SelectItem value="SHOULD_HAVE">Should Have</SelectItem>
                  <SelectItem value="COULD_HAVE">Could Have</SelectItem>
                  <SelectItem value="WONT_HAVE">Won&apos;t Have</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleInputChange}
              placeholder="Describe el item..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="storyPoints">Story Points</Label>
              <Select
                value={formData.storyPoints}
                onValueChange={(v) => handleSelectChange("storyPoints", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Sin estimar</SelectItem>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="8">8</SelectItem>
                  <SelectItem value="13">13</SelectItem>
                  <SelectItem value="21">21</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="etiquetas">Etiquetas</Label>
              <Input
                id="etiquetas"
                name="etiquetas"
                value={formData.etiquetas}
                onChange={handleInputChange}
                placeholder="frontend, api, urgente"
              />
              <p className="text-xs text-muted-foreground">Separadas por comas</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="criteriosAceptacion">Criterios de Aceptación</Label>
            <Textarea
              id="criteriosAceptacion"
              name="criteriosAceptacion"
              value={formData.criteriosAceptacion}
              onChange={handleInputChange}
              placeholder="Dado... Cuando... Entonces..."
              rows={4}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !formData.titulo}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {item ? "Guardar cambios" : "Agregar al backlog"}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
