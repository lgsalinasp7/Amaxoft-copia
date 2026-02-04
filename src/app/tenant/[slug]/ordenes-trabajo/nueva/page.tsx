/**
 * Crear Nueva Orden de Trabajo
 *
 * Formulario completo para crear una nueva orden de trabajo.
 */

"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { toast } from "sonner";
import { createOrdenSchema, type CreateOrdenInput } from "@/lib/validations/orden.schemas";
import { z } from "zod";

export default function NuevaOrdenPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<Partial<CreateOrdenInput>>({
    titulo: "",
    descripcion: "",
    tipo: "DESARROLLO",
    prioridad: "MEDIA",
    fechaInicio: undefined,
    fechaEntregaEstimada: undefined,
    presupuesto: undefined,
    horasEstimadas: undefined,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (
    field: keyof CreateOrdenInput,
    value: string | number | Date | undefined
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      // Validar con Zod
      const validatedData = createOrdenSchema.parse({
        ...formData,
        fechaInicio: formData.fechaInicio ? new Date(formData.fechaInicio) : undefined,
        fechaEntregaEstimada: formData.fechaEntregaEstimada
          ? new Date(formData.fechaEntregaEstimada)
          : undefined,
      });

      const response = await fetch(`/api/tenant/${slug}/ordenes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.details) {
          // Errores de validación de Zod
          const zodErrors: Record<string, string> = {};
          errorData.details.forEach((issue: z.ZodIssue) => {
            const path = issue.path.join(".");
            zodErrors[path] = issue.message;
          });
          setErrors(zodErrors);
          toast.error("Por favor corrige los errores en el formulario");
          return;
        }
        throw new Error(errorData.error || "Error al crear la orden");
      }

      const result = await response.json();
      toast.success("Orden creada exitosamente");
      router.push(`/tenant/${slug}/ordenes-trabajo/${result.data.id}`);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const zodErrors: Record<string, string> = {};
        error.issues.forEach((issue) => {
          const path = issue.path.join(".");
          zodErrors[path] = issue.message;
        });
        setErrors(zodErrors);
        toast.error("Por favor corrige los errores en el formulario");
      } else {
        console.error("Error creating orden:", error);
        toast.error(error instanceof Error ? error.message : "Error al crear la orden");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  return (
    <ProtectedTenantPage permission="ordenes.crear" pageTitle="Nueva Orden de Trabajo">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/tenant/${slug}/ordenes-trabajo`)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Nueva Orden de Trabajo</h1>
            <p className="text-gray-500">Completa el formulario para crear una nueva orden</p>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información General</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Título */}
              <div className="space-y-2">
                <Label htmlFor="titulo">
                  Título <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="titulo"
                  value={formData.titulo || ""}
                  onChange={(e) => handleChange("titulo", e.target.value)}
                  placeholder="Ej: Implementación Sistema ERP"
                  className={errors.titulo ? "border-red-500" : ""}
                />
                {errors.titulo && <p className="text-sm text-red-500">{errors.titulo}</p>}
              </div>

              {/* Descripción */}
              <div className="space-y-2">
                <Label htmlFor="descripcion">
                  Descripción <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="descripcion"
                  value={formData.descripcion || ""}
                  onChange={(e) => handleChange("descripcion", e.target.value)}
                  placeholder="Describe los detalles de la orden de trabajo..."
                  rows={4}
                  className={errors.descripcion ? "border-red-500" : ""}
                />
                {errors.descripcion && <p className="text-sm text-red-500">{errors.descripcion}</p>}
              </div>

              {/* Tipo y Prioridad */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tipo">Tipo</Label>
                  <Select
                    value={formData.tipo || "DESARROLLO"}
                    onValueChange={(value) => handleChange("tipo", value)}
                  >
                    <SelectTrigger id="tipo">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DESARROLLO">Desarrollo</SelectItem>
                      <SelectItem value="MANTENIMIENTO">Mantenimiento</SelectItem>
                      <SelectItem value="SOPORTE">Soporte</SelectItem>
                      <SelectItem value="CONSULTORIA">Consultoría</SelectItem>
                      <SelectItem value="IMPLEMENTACION">Implementación</SelectItem>
                      <SelectItem value="CAPACITACION">Capacitación</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prioridad">Prioridad</Label>
                  <Select
                    value={formData.prioridad || "MEDIA"}
                    onValueChange={(value) => handleChange("prioridad", value)}
                  >
                    <SelectTrigger id="prioridad">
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
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fechas y Presupuesto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Fechas */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fechaInicio">Fecha de Inicio</Label>
                  <Input
                    id="fechaInicio"
                    type="date"
                    value={
                      formData.fechaInicio
                        ? new Date(formData.fechaInicio).toISOString().split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      handleChange(
                        "fechaInicio",
                        e.target.value ? new Date(e.target.value) : undefined
                      )
                    }
                    className={errors.fechaInicio ? "border-red-500" : ""}
                  />
                  {errors.fechaInicio && (
                    <p className="text-sm text-red-500">{errors.fechaInicio}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fechaEntregaEstimada">Fecha de Entrega Estimada</Label>
                  <Input
                    id="fechaEntregaEstimada"
                    type="date"
                    value={
                      formData.fechaEntregaEstimada
                        ? new Date(formData.fechaEntregaEstimada).toISOString().split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      handleChange(
                        "fechaEntregaEstimada",
                        e.target.value ? new Date(e.target.value) : undefined
                      )
                    }
                    className={errors.fechaEntregaEstimada ? "border-red-500" : ""}
                  />
                  {errors.fechaEntregaEstimada && (
                    <p className="text-sm text-red-500">{errors.fechaEntregaEstimada}</p>
                  )}
                </div>
              </div>

              {/* Presupuesto y Horas */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="presupuesto">Presupuesto Estimado</Label>
                  <Input
                    id="presupuesto"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.presupuesto || ""}
                    onChange={(e) =>
                      handleChange(
                        "presupuesto",
                        e.target.value ? parseFloat(e.target.value) : undefined
                      )
                    }
                    placeholder="0.00"
                    className={errors.presupuesto ? "border-red-500" : ""}
                  />
                  {errors.presupuesto && (
                    <p className="text-sm text-red-500">{errors.presupuesto}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="horasEstimadas">Horas Estimadas</Label>
                  <Input
                    id="horasEstimadas"
                    type="number"
                    min="0"
                    step="0.5"
                    value={formData.horasEstimadas || ""}
                    onChange={(e) =>
                      handleChange(
                        "horasEstimadas",
                        e.target.value ? parseFloat(e.target.value) : undefined
                      )
                    }
                    placeholder="0"
                    className={errors.horasEstimadas ? "border-red-500" : ""}
                  />
                  {errors.horasEstimadas && (
                    <p className="text-sm text-red-500">{errors.horasEstimadas}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Botones */}
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/tenant/${slug}/ordenes-trabajo`)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <PermissionGate permission="ordenes.crear">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creando...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Crear Orden
                  </>
                )}
              </Button>
            </PermissionGate>
          </div>
        </form>
      </div>
    </ProtectedTenantPage>
  );
}
