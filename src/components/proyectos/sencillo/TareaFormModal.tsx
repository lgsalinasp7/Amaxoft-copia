"use client";

/**
 * Modal para crear/editar tareas (Modo Sencillo)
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

interface Tarea {
  id: string;
  nombre: string;
  descripcion?: string;
  estado: "PENDIENTE" | "EN_PROGRESO" | "COMPLETADA" | "BLOQUEADA";
  prioridad?: "BAJA" | "MEDIA" | "ALTA" | "URGENTE";
  horasEstimadas?: number;
  fechaFinEstimada?: string;
  asignadoAId?: string;
}

interface Usuario {
  id: string;
  nombre: string;
}

interface TareaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tarea: Tarea) => void;
  tarea?: Tarea | null;
  proyectoId: string;
  tenantSlug: string;
  usuarios?: Usuario[];
}

export function TareaFormModal({
  isOpen,
  onClose,
  onSave,
  tarea,
  proyectoId,
  tenantSlug,
  usuarios = [],
}: TareaFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    prioridad: "MEDIA",
    horasEstimadas: "",
    fechaFinEstimada: "",
    asignadoAId: "",
  });

  // Reset form cuando se abre/cierra el modal
  useEffect(() => {
    if (isOpen) {
      if (tarea) {
        setFormData({
          nombre: tarea.nombre,
          descripcion: tarea.descripcion || "",
          prioridad: tarea.prioridad || "MEDIA",
          horasEstimadas: tarea.horasEstimadas?.toString() || "",
          fechaFinEstimada: tarea.fechaFinEstimada || "",
          asignadoAId: tarea.asignadoAId || "",
        });
      } else {
        setFormData({
          nombre: "",
          descripcion: "",
          prioridad: "MEDIA",
          horasEstimadas: "",
          fechaFinEstimada: "",
          asignadoAId: "",
        });
      }
    }
  }, [isOpen, tarea]);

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
      const url = tarea
        ? `/api/tenant/${tenantSlug}/proyectos/${proyectoId}/tareas/${tarea.id}`
        : `/api/tenant/${tenantSlug}/proyectos/${proyectoId}/tareas`;
      const method = tarea ? "PUT" : "POST";

      const payload = {
        ...formData,
        horasEstimadas: formData.horasEstimadas ? parseInt(formData.horasEstimadas) : undefined,
        asignadoAId: formData.asignadoAId || undefined,
        fechaFinEstimada: formData.fechaFinEstimada || undefined,
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(tarea ? "Tarea actualizada" : "Tarea creada", {
          description: tarea
            ? "La tarea se actualizó correctamente."
            : "La tarea se creó correctamente.",
        });
        onSave(data.data);
        onClose();
      } else {
        toast.error("Error al guardar", {
          description: data.error || "No se pudo guardar la tarea",
        });
      }
    } catch (error) {
      console.error("Error saving tarea:", error);
      toast.error("Error al guardar la tarea", {
        description: "Ocurrió un error inesperado. Intenta nuevamente.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{tarea ? "Editar Tarea" : "Nueva Tarea"}</DialogTitle>
          <DialogDescription>
            {tarea ? "Modifica la información de la tarea" : "Agrega una nueva tarea al proyecto"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">
              Nombre de la tarea <span className="text-red-500">*</span>
            </Label>
            <Input
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              placeholder="Ej: Diseñar pantalla de inicio"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleInputChange}
              placeholder="Describe qué se debe hacer..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="prioridad">Prioridad</Label>
              <Select
                value={formData.prioridad}
                onValueChange={(v) => handleSelectChange("prioridad", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BAJA">Baja</SelectItem>
                  <SelectItem value="MEDIA">Media</SelectItem>
                  <SelectItem value="ALTA">Alta</SelectItem>
                  <SelectItem value="URGENTE">Urgente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="horasEstimadas">Horas estimadas</Label>
              <Input
                id="horasEstimadas"
                name="horasEstimadas"
                type="number"
                value={formData.horasEstimadas}
                onChange={handleInputChange}
                placeholder="8"
                min="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fechaFinEstimada">Fecha límite</Label>
              <Input
                id="fechaFinEstimada"
                name="fechaFinEstimada"
                type="date"
                value={formData.fechaFinEstimada}
                onChange={handleInputChange}
              />
            </div>

            {usuarios.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="asignadoAId">Asignar a</Label>
                <Select
                  value={formData.asignadoAId}
                  onValueChange={(v) => handleSelectChange("asignadoAId", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sin asignar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Sin asignar</SelectItem>
                    {usuarios.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading || !formData.nombre}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {tarea ? "Guardar cambios" : "Crear tarea"}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
