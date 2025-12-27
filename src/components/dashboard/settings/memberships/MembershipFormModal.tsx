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
import { FormSection } from "../shared/FormSection";
import { ColorPicker } from "../shared/ColorPicker";
import { FeaturesEditor } from "../shared/FeaturesEditor";
import { ImageUploader } from "../shared/ImageUploader";
import { PreviewCard } from "../shared/PreviewCard";
import { toast } from "sonner";

interface Membership {
  id: string;
  name: string;
  price: number | string;
  period: string;
  discount: number;
  features: string[];
  color: string;
  bgGradient: string;
  popular: boolean;
  imageThumbnail?: string;
  modalTitle?: string;
  modalDescription?: string;
  modalDetailedFeatures?: string;
  modalBenefits?: string;
  modalImage?: string;
  isActive: boolean;
}

interface MembershipFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  membership?: Membership | null;
}

export function MembershipFormModal({
  isOpen,
  onClose,
  onSave,
  membership,
}: MembershipFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    period: "COP/año",
    discount: 0,
    features: [] as string[],
    color: "#166099",
    bgGradient: "from-blue-500 to-blue-700",
    popular: false,
    imageThumbnail: "",
    modalTitle: "",
    modalDescription: "",
    modalDetailedFeatures: [] as string[],
    modalBenefits: [] as string[],
    modalImage: "",
    isActive: true,
  });

  useEffect(() => {
    if (membership) {
      setFormData({
        name: membership.name,
        price:
          typeof membership.price === "number" ? membership.price.toString() : membership.price,
        period: membership.period,
        discount: membership.discount,
        features: membership.features || [],
        color: membership.color || "#166099",
        bgGradient: membership.bgGradient || "from-blue-500 to-blue-700",
        popular: membership.popular || false,
        imageThumbnail: membership.imageThumbnail || "",
        modalTitle: membership.modalTitle || "",
        modalDescription: membership.modalDescription || "",
        modalDetailedFeatures: membership.modalDetailedFeatures
          ? JSON.parse(membership.modalDetailedFeatures)
          : [],
        modalBenefits: membership.modalBenefits ? JSON.parse(membership.modalBenefits) : [],
        modalImage: membership.modalImage || "",
        isActive: membership.isActive,
      });
    } else {
      setFormData({
        name: "",
        price: "",
        period: "COP/año",
        discount: 0,
        features: [],
        color: "#166099",
        bgGradient: "from-blue-500 to-blue-700",
        popular: false,
        imageThumbnail: "",
        modalTitle: "",
        modalDescription: "",
        modalDetailedFeatures: [],
        modalBenefits: [],
        modalImage: "",
        isActive: true,
      });
    }
  }, [membership, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        name: formData.name,
        price: parseFloat(formData.price),
        period: formData.period,
        discount: formData.discount,
        features: formData.features,
        color: formData.color,
        bgGradient: formData.bgGradient,
        popular: formData.popular,
        imageThumbnail: formData.imageThumbnail || undefined,
        modalTitle: formData.modalTitle || undefined,
        modalDescription: formData.modalDescription || undefined,
        modalDetailedFeatures: JSON.stringify(formData.modalDetailedFeatures) || undefined,
        modalBenefits: JSON.stringify(formData.modalBenefits) || undefined,
        modalImage: formData.modalImage || undefined,
        isActive: formData.isActive,
      };

      const url = membership ? `/api/memberships/${membership.id}` : "/api/memberships";
      const method = membership ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Membresía guardada", {
          description: membership
            ? "La membresía se actualizó correctamente."
            : "La membresía se creó correctamente.",
        });
        onSave();
      } else {
        const error = await response.json();
        toast.error("Error al guardar", {
          description: error.error || "No se pudo guardar la membresía",
        });
      }
    } catch (error) {
      console.error("Error saving membership:", error);
      toast.error("Error al guardar la membresía", {
        description: "Ocurrió un error inesperado. Intenta nuevamente.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{membership ? "Editar Membresía" : "Nueva Membresía"}</DialogTitle>
          <DialogDescription>
            Completa la información de la membresía. Los cambios se reflejarán en la landing page.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-4 gap-2 p-2 h-auto bg-slate-100 rounded-lg">
              <TabsTrigger
                value="basic"
                className="px-4 py-2.5 text-sm font-medium rounded-md transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-slate-900 data-[state=inactive]:text-slate-600 hover:text-slate-900"
              >
                Básica
              </TabsTrigger>
              <TabsTrigger
                value="card"
                className="px-4 py-2.5 text-sm font-medium rounded-md transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-slate-900 data-[state=inactive]:text-slate-600 hover:text-slate-900"
              >
                Tarjeta
              </TabsTrigger>
              <TabsTrigger
                value="modal"
                className="px-4 py-2.5 text-sm font-medium rounded-md transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-slate-900 data-[state=inactive]:text-slate-600 hover:text-slate-900"
              >
                Detalles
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
                  <div className="space-y-2">
                    <Label>
                      Nombre <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ej: PRO"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      Precio <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="960000"
                      required
                      min="0"
                      step="1000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      Período <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      value={formData.period}
                      onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                      placeholder="COP/año"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Descuento (%)</Label>
                    <Input
                      type="number"
                      value={formData.discount}
                      onChange={(e) =>
                        setFormData({ ...formData, discount: parseInt(e.target.value) || 0 })
                      }
                      placeholder="0"
                      min="0"
                      max="100"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.popular}
                    onCheckedChange={(checked) => setFormData({ ...formData, popular: checked })}
                  />
                  <Label>Marcar como &quot;Más Popular&quot;</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                  <Label>Activa</Label>
                </div>
              </FormSection>
            </TabsContent>

            <TabsContent value="card" className="space-y-4">
              <FormSection title="Configuración de la Tarjeta Principal">
                <ColorPicker
                  label="Color Principal"
                  value={formData.color}
                  onChange={(value) => setFormData({ ...formData, color: value })}
                  required
                />
                <div className="space-y-2">
                  <Label>Gradiente de Fondo (Tailwind)</Label>
                  <Input
                    value={formData.bgGradient}
                    onChange={(e) => setFormData({ ...formData, bgGradient: e.target.value })}
                    placeholder="from-blue-500 to-blue-700"
                  />
                  <p className="text-xs text-gray-500">Ejemplo: from-blue-500 to-blue-700</p>
                </div>
                <ImageUploader
                  label="Imagen de la Tarjeta"
                  value={formData.imageThumbnail}
                  onChange={(value) => setFormData({ ...formData, imageThumbnail: value })}
                />
                <FeaturesEditor
                  label="Características Principales"
                  features={formData.features}
                  onChange={(features) => setFormData({ ...formData, features })}
                  placeholder="Agregar característica..."
                />
              </FormSection>
            </TabsContent>

            <TabsContent value="modal" className="space-y-4">
              <FormSection title="Modal de Detalles">
                <div className="space-y-2">
                  <Label>Título del Modal</Label>
                  <Input
                    value={formData.modalTitle}
                    onChange={(e) => setFormData({ ...formData, modalTitle: e.target.value })}
                    placeholder="Ej: Membresía PRO - Ideal para Pymes"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Descripción Extendida</Label>
                  <Textarea
                    value={formData.modalDescription}
                    onChange={(e) => setFormData({ ...formData, modalDescription: e.target.value })}
                    placeholder="Descripción detallada de la membresía..."
                    rows={4}
                  />
                </div>
                <FeaturesEditor
                  label="Características Detalladas"
                  features={formData.modalDetailedFeatures}
                  onChange={(features) =>
                    setFormData({ ...formData, modalDetailedFeatures: features })
                  }
                  placeholder="Agregar característica detallada..."
                />
                <FeaturesEditor
                  label="Beneficios"
                  features={formData.modalBenefits}
                  onChange={(features) => setFormData({ ...formData, modalBenefits: features })}
                  placeholder="Agregar beneficio..."
                />
                <ImageUploader
                  label="Imagen del Modal"
                  value={formData.modalImage}
                  onChange={(value) => setFormData({ ...formData, modalImage: value })}
                />
              </FormSection>
            </TabsContent>

            <TabsContent value="preview" className="space-y-4">
              <FormSection title="Vista Previa">
                <PreviewCard
                  type="membership"
                  data={{
                    name: formData.name || "Nombre de la membresía",
                    price: parseFloat(formData.price) || 0,
                    period: formData.period,
                    description: formData.modalDescription,
                    features: formData.features,
                    image: formData.imageThumbnail,
                    color: formData.color,
                    bgGradient: formData.bgGradient,
                    popular: formData.popular,
                    discount: formData.discount,
                  }}
                />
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
