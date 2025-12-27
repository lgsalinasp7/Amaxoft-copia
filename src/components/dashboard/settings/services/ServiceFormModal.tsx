"use client";

import React, { useState, useEffect } from "react";
import { X, Save, Loader2 } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormSection } from "../shared/FormSection";
import { PreviewCard } from "../shared/PreviewCard";
import { toast } from "sonner";

interface ServiceCategory {
  id: string;
  name: string;
}

interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  pricingType: string;
  minQuantity?: number;
  maxQuantity?: number;
  categoryId: string;
  category?: ServiceCategory;
  isActive: boolean;
}

interface ServiceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  service?: Service | null;
}

export function ServiceFormModal({ isOpen, onClose, onSave, service }: ServiceFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    pricingType: "FIXED" as "FIXED" | "PER_HOUR" | "PER_MONTH" | "PER_MODULE",
    minQuantity: "",
    maxQuantity: "",
    categoryId: "",
    isActive: true,
  });

  // Cargar categorías
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await fetch("/api/services");
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setCategories(data.data || []);
          }
        }
      } catch (error) {
        console.error("Error loading categories:", error);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    if (isOpen) {
      loadCategories();
    }
  }, [isOpen]);

  // Cargar datos del servicio si existe
  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name,
        description: service.description || "",
        price: service.price.toString(),
        pricingType: service.pricingType as "FIXED" | "PER_HOUR" | "PER_MONTH" | "PER_MODULE",
        minQuantity: service.minQuantity?.toString() || "",
        maxQuantity: service.maxQuantity?.toString() || "",
        categoryId: service.categoryId,
        isActive: service.isActive,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        price: "",
        pricingType: "FIXED",
        minQuantity: "",
        maxQuantity: "",
        categoryId: "",
        isActive: true,
      });
    }
  }, [service, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        name: formData.name,
        description: formData.description || undefined,
        price: parseFloat(formData.price),
        pricingType: formData.pricingType as "FIXED" | "PER_HOUR" | "PER_MONTH" | "PER_MODULE",
        minQuantity: formData.minQuantity ? parseInt(formData.minQuantity) : undefined,
        maxQuantity: formData.maxQuantity ? parseInt(formData.maxQuantity) : undefined,
        categoryId: formData.categoryId,
        isActive: formData.isActive,
      };

      const url = service ? `/api/services/${service.id}` : "/api/services";
      const method = service ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Servicio guardado", {
          description: service
            ? "El servicio se actualizó correctamente."
            : "El servicio se creó correctamente.",
        });
        onSave();
      } else {
        const error = await response.json();
        toast.error("Error al guardar", {
          description: error.error || "No se pudo guardar el servicio",
        });
      }
    } catch (error) {
      console.error("Error saving service:", error);
      toast.error("Error al guardar el servicio", {
        description: "Ocurrió un error inesperado. Intenta nuevamente.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price: number, pricingType: string) => {
    const formatted = price.toLocaleString("es-CO");
    switch (pricingType) {
      case "PER_HOUR":
        return `${formatted} COP/hora`;
      case "PER_MONTH":
        return `${formatted} COP/mes`;
      case "PER_MODULE":
        return `${formatted} COP/módulo`;
      default:
        return `${formatted} COP`;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{service ? "Editar Servicio" : "Nuevo Servicio"}</DialogTitle>
          <DialogDescription>
            Completa la información del servicio. Los cambios se reflejarán en la landing page.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-2 gap-2 p-2 h-auto bg-slate-100 rounded-lg">
              <TabsTrigger
                value="basic"
                className="px-4 py-2.5 text-sm font-medium rounded-md transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-slate-900 data-[state=inactive]:text-slate-600 hover:text-slate-900"
              >
                Básica
              </TabsTrigger>
              <TabsTrigger
                value="preview"
                className="px-4 py-2.5 text-sm font-medium rounded-md transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-slate-900 data-[state=inactive]:text-slate-600 hover:text-slate-900"
              >
                Previa
              </TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <FormSection title="Información Básica">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <Label>
                      Nombre <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ej: Consulta de Soporte"
                      required
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Descripción</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Descripción del servicio..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      Precio (COP) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="120000"
                      required
                      min="0"
                      step="1000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      Tipo de Precio <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.pricingType}
                      onValueChange={(value: "FIXED" | "PER_HOUR" | "PER_MONTH" | "PER_MODULE") =>
                        setFormData({ ...formData, pricingType: value })
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FIXED">Fijo</SelectItem>
                        <SelectItem value="PER_HOUR">Por Hora</SelectItem>
                        <SelectItem value="PER_MONTH">Por Mes</SelectItem>
                        <SelectItem value="PER_MODULE">Por Módulo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Cantidad Mínima</Label>
                    <Input
                      type="number"
                      value={formData.minQuantity}
                      onChange={(e) => setFormData({ ...formData, minQuantity: e.target.value })}
                      placeholder="1"
                      min="1"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Cantidad Máxima</Label>
                    <Input
                      type="number"
                      value={formData.maxQuantity}
                      onChange={(e) => setFormData({ ...formData, maxQuantity: e.target.value })}
                      placeholder="999"
                      min="1"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>
                      Categoría <span className="text-red-500">*</span>
                    </Label>
                    {isLoadingCategories ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm text-gray-500">Cargando categorías...</span>
                      </div>
                    ) : (
                      <Select
                        value={formData.categoryId}
                        onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona una categoría" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                  <Label>Activo</Label>
                </div>
              </FormSection>
            </TabsContent>

            <TabsContent value="preview" className="space-y-4">
              <FormSection title="Vista Previa">
                <div className="bg-white rounded-2xl shadow-lg border-[3px] border-slate-300 p-6">
                  <h3 className="text-lg font-bold mb-2">
                    {formData.name || "Nombre del servicio"}
                  </h3>
                  {formData.description && (
                    <p className="text-sm text-gray-600 mb-4">{formData.description}</p>
                  )}
                  {formData.price && (
                    <p className="text-xl font-bold text-[#166099] mb-2">
                      {formatPrice(parseFloat(formData.price) || 0, formData.pricingType)}
                    </p>
                  )}
                  {formData.categoryId && (
                    <p className="text-xs text-gray-500">
                      Categoría:{" "}
                      {categories.find((c) => c.id === formData.categoryId)?.name || "N/A"}
                    </p>
                  )}
                </div>
              </FormSection>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-gradient-to-r from-[#166099] to-[#3698d0]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Guardar
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
