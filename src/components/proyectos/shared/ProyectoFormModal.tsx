"use client";

/**
 * Modal para crear/editar proyectos
 * Sigue el patrón de modales del proyecto (Dialog de Radix UI + sonner)
 */

import React, { useState, useEffect } from "react";
import { Save, Loader2, ClipboardList, Layers, CheckCircle2 } from "lucide-react";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type MetodoGestion = "SENCILLO" | "SCRUM";

interface Proyecto {
  id: string;
  codigo: string;
  nombre: string;
  descripcion?: string;
  metodoGestion: MetodoGestion;
  estado?: string;
  porcentajeAvance?: number;
  fechaInicio?: string;
  fechaFinEstimada?: string;
  prioridad?: string;
  clienteNombre?: string;
  clienteEmail?: string;
  clienteTelefono?: string;
  objetivoProyecto?: string;
  visionProducto?: string;
}

interface ProyectoFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (proyecto: Proyecto) => void;
  proyecto?: Proyecto | null;
  tenantSlug: string;
}

export function ProyectoFormModal({
  isOpen,
  onClose,
  onSave,
  proyecto,
  tenantSlug,
}: ProyectoFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    metodoGestion: "SENCILLO" as MetodoGestion,
    nombre: "",
    descripcion: "",
    fechaInicio: new Date().toISOString().split("T")[0],
    fechaFinEstimada: "",
    prioridad: "MEDIA",
    clienteNombre: "",
    clienteEmail: "",
    clienteTelefono: "",
    objetivoProyecto: "",
    visionProducto: "",
  });

  // Reset form cuando se abre/cierra el modal
  useEffect(() => {
    if (isOpen) {
      if (proyecto) {
        // Modo edición
        setFormData({
          metodoGestion: proyecto.metodoGestion,
          nombre: proyecto.nombre,
          descripcion: proyecto.descripcion || "",
          fechaInicio: proyecto.fechaInicio || new Date().toISOString().split("T")[0],
          fechaFinEstimada: proyecto.fechaFinEstimada || "",
          prioridad: proyecto.prioridad || "MEDIA",
          clienteNombre: proyecto.clienteNombre || "",
          clienteEmail: proyecto.clienteEmail || "",
          clienteTelefono: proyecto.clienteTelefono || "",
          objetivoProyecto: proyecto.objetivoProyecto || "",
          visionProducto: proyecto.visionProducto || "",
        });
        setStep(2); // Ir directo al formulario en modo edición
      } else {
        // Modo creación
        setFormData({
          metodoGestion: "SENCILLO",
          nombre: "",
          descripcion: "",
          fechaInicio: new Date().toISOString().split("T")[0],
          fechaFinEstimada: "",
          prioridad: "MEDIA",
          clienteNombre: "",
          clienteEmail: "",
          clienteTelefono: "",
          objetivoProyecto: "",
          visionProducto: "",
        });
        setStep(1);
      }
    }
  }, [isOpen, proyecto]);

  const handleMetodoSelect = (metodo: MetodoGestion) => {
    setFormData({ ...formData, metodoGestion: metodo });
    setStep(2);
  };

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
      const url = proyecto
        ? `/api/tenant/${tenantSlug}/proyectos/${proyecto.id}`
        : `/api/tenant/${tenantSlug}/proyectos`;
      const method = proyecto ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(proyecto ? "Proyecto actualizado" : "Proyecto creado", {
          description:
            formData.metodoGestion === "SCRUM"
              ? "Proyecto Scrum creado. Se ha configurado el equipo inicial y Sprint 0."
              : proyecto
                ? "El proyecto se actualizó correctamente."
                : "El proyecto se creó correctamente.",
        });
        onSave(data.data);
        onClose();
      } else {
        toast.error("Error al guardar", {
          description: data.error || "No se pudo guardar el proyecto",
        });
      }
    } catch (error) {
      console.error("Error saving proyecto:", error);
      toast.error("Error al guardar el proyecto", {
        description: "Ocurrió un error inesperado. Intenta nuevamente.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 1: Selección de modo (solo para creación)
  const renderModoSelector = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold">¿Cómo quieres gestionar tu proyecto?</h3>
        <p className="text-sm text-muted-foreground">
          Elige el modo que mejor se adapte a tu forma de trabajo
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Modo Sencillo */}
        <Card
          className={cn(
            "cursor-pointer transition-all hover:shadow-md hover:border-emerald-500",
            formData.metodoGestion === "SENCILLO" && "border-emerald-500 ring-2 ring-emerald-500/20"
          )}
          onClick={() => handleMetodoSelect("SENCILLO")}
        >
          <CardHeader className="text-center pb-2">
            <div className="mx-auto bg-emerald-100 p-3 rounded-full w-fit mb-2">
              <ClipboardList className="h-6 w-6 text-emerald-600" />
            </div>
            <CardTitle className="text-base">Modo Sencillo</CardTitle>
            <CardDescription className="text-xs">
              Para equipos pequeños o principiantes
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-emerald-600 flex-shrink-0" />
                Lista de tareas simple
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-emerald-600 flex-shrink-0" />
                Progreso visual intuitivo
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-emerald-600 flex-shrink-0" />
                Sin metodologías complejas
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Modo Scrum */}
        <Card
          className={cn(
            "cursor-pointer transition-all hover:shadow-md hover:border-purple-500",
            formData.metodoGestion === "SCRUM" && "border-purple-500 ring-2 ring-purple-500/20"
          )}
          onClick={() => handleMetodoSelect("SCRUM")}
        >
          <CardHeader className="text-center pb-2">
            <div className="mx-auto bg-purple-100 p-3 rounded-full w-fit mb-2">
              <Layers className="h-6 w-6 text-purple-600" />
            </div>
            <CardTitle className="text-base">Modo Scrum</CardTitle>
            <CardDescription className="text-xs">
              Para metodologías ágiles avanzadas
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-purple-600 flex-shrink-0" />
                Sprints y Backlogs
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-purple-600 flex-shrink-0" />
                Roles Scrum (PO, SM, Dev)
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-purple-600 flex-shrink-0" />
                Métricas avanzadas (EVM)
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Step 2: Formulario de información
  const renderFormulario = () => (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Badge del modo seleccionado */}
      {!proyecto && (
        <div className="flex items-center justify-center">
          <div
            className={cn(
              "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium",
              formData.metodoGestion === "SCRUM"
                ? "bg-purple-100 text-purple-700"
                : "bg-emerald-100 text-emerald-700"
            )}
          >
            {formData.metodoGestion === "SCRUM" ? (
              <Layers className="h-4 w-4" />
            ) : (
              <ClipboardList className="h-4 w-4" />
            )}
            Modo {formData.metodoGestion === "SCRUM" ? "Scrum" : "Sencillo"}
          </div>
        </div>
      )}

      {/* Información básica */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="nombre">
            Nombre del proyecto <span className="text-red-500">*</span>
          </Label>
          <Input
            id="nombre"
            name="nombre"
            value={formData.nombre}
            onChange={handleInputChange}
            placeholder="Ej: Desarrollo de App Móvil"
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
            placeholder="Describe brevemente el proyecto..."
            rows={2}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fechaInicio">Fecha de inicio</Label>
            <Input
              id="fechaInicio"
              name="fechaInicio"
              type="date"
              value={formData.fechaInicio}
              onChange={handleInputChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fechaFinEstimada">Fecha fin estimada</Label>
            <Input
              id="fechaFinEstimada"
              name="fechaFinEstimada"
              type="date"
              value={formData.fechaFinEstimada}
              onChange={handleInputChange}
            />
          </div>
        </div>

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

        {/* Info de cliente */}
        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium mb-3">Información del cliente (opcional)</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="clienteNombre" className="text-xs">
                Nombre
              </Label>
              <Input
                id="clienteNombre"
                name="clienteNombre"
                value={formData.clienteNombre}
                onChange={handleInputChange}
                className="h-9"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clienteEmail" className="text-xs">
                Email
              </Label>
              <Input
                id="clienteEmail"
                name="clienteEmail"
                type="email"
                value={formData.clienteEmail}
                onChange={handleInputChange}
                className="h-9"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clienteTelefono" className="text-xs">
                Teléfono
              </Label>
              <Input
                id="clienteTelefono"
                name="clienteTelefono"
                value={formData.clienteTelefono}
                onChange={handleInputChange}
                className="h-9"
              />
            </div>
          </div>
        </div>

        {/* Campos específicos para Scrum */}
        {formData.metodoGestion === "SCRUM" && (
          <div className="pt-4 border-t">
            <h4 className="text-sm font-medium mb-3">Configuración Scrum</h4>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="objetivoProyecto" className="text-xs">
                  Objetivo del Proyecto
                </Label>
                <Textarea
                  id="objetivoProyecto"
                  name="objetivoProyecto"
                  value={formData.objetivoProyecto}
                  onChange={handleInputChange}
                  placeholder="¿Qué problema resuelve este proyecto?"
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visionProducto" className="text-xs">
                  Visión del Producto
                </Label>
                <Textarea
                  id="visionProducto"
                  name="visionProducto"
                  value={formData.visionProducto}
                  onChange={handleInputChange}
                  placeholder="¿Cómo se verá el producto final?"
                  rows={2}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Botones */}
      <div className="flex justify-between gap-2 pt-4 border-t">
        {!proyecto && step === 2 && (
          <Button type="button" variant="outline" onClick={() => setStep(1)}>
            Cambiar modo
          </Button>
        )}
        <div className="flex gap-2 ml-auto">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={isLoading || !formData.nombre}
            className={cn(
              formData.metodoGestion === "SCRUM"
                ? "bg-purple-600 hover:bg-purple-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                {proyecto ? "Guardar cambios" : "Crear proyecto"}
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{proyecto ? "Editar Proyecto" : "Nuevo Proyecto"}</DialogTitle>
          <DialogDescription>
            {proyecto
              ? "Modifica la información del proyecto"
              : step === 1
                ? "Selecciona el modo de gestión para tu proyecto"
                : "Completa la información del proyecto"}
          </DialogDescription>
        </DialogHeader>

        {!proyecto && step === 1 ? renderModoSelector() : renderFormulario()}
      </DialogContent>
    </Dialog>
  );
}
