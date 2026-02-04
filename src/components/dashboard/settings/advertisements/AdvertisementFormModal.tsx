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
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { FormSection } from "../shared/FormSection";
import { ImageUploader } from "../shared/ImageUploader";
import { PreviewCard } from "../shared/PreviewCard";
import { toast } from "sonner";

interface Advertisement {
  id: string;
  title?: string;
  description?: string;
  image: string;
  icon?: string;
  color?: string;
  bgColor?: string;
  features?: string[];
  displayOrder: number;
  isActive: boolean;
  imagePosition?: string;
  objectFit?: string;
}

interface AdvertisementFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  advertisement?: Advertisement | null;
  suggestedOrder?: number;
}

export function AdvertisementFormModal({
  isOpen,
  onClose,
  onSave,
  advertisement,
  suggestedOrder = 1,
}: AdvertisementFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    image: "",
    displayOrder: 0,
    isActive: true,
    imagePosition: "center center",
    objectFit: "cover",
  });

  // Efecto para cargar datos cuando se edita o se abre como nuevo
  useEffect(() => {
    if (!isOpen) return;

    if (advertisement) {
      setFormData({
        image: advertisement.image,
        displayOrder: advertisement.displayOrder || 0,
        isActive: advertisement.isActive,
        imagePosition: advertisement.imagePosition || "center center",
        objectFit: advertisement.objectFit || "cover",
      });
    } else {
      // Nueva publicidad - empezar con el orden sugerido
      setFormData({
        image: "",
        displayOrder: suggestedOrder,
        isActive: true,
        imagePosition: "center center",
        objectFit: "cover",
      });
    }
  }, [isOpen, advertisement, suggestedOrder]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Solo imagen y orden - campos opcionales con valores por defecto
      const payload = {
        title: "",
        description: "",
        image: formData.image,
        icon: undefined,
        color: "#166099",
        bgColor: undefined,
        features: [],
        displayOrder: formData.displayOrder,
        isActive: formData.isActive,
        imagePosition: formData.imagePosition,
        objectFit: formData.objectFit,
      };

      const url = advertisement ? `/api/advertisements/${advertisement.id}` : "/api/advertisements";
      const method = advertisement ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Publicidad guardada", {
          description: advertisement
            ? "La publicidad se actualizó correctamente."
            : "La publicidad se creó correctamente.",
        });
        onSave();
      } else {
        const error = await response.json();
        toast.error("Error al guardar", {
          description: error.error || "No se pudo guardar la publicidad",
        });
      }
    } catch (error) {
      console.error("Error saving advertisement:", error);
      toast.error("Error al guardar la publicidad", {
        description: "Ocurrió un error inesperado. Intenta nuevamente.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{advertisement ? "Editar Publicidad" : "Nueva Publicidad"}</DialogTitle>
          <DialogDescription>
            Gestiona las imágenes del hero de la landing page. El orden determina cómo se mostrarán.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <FormSection title="Imagen del Hero">
            <div className="space-y-4">
              {/* Imagen */}
              <div className="space-y-2">
                <Label>
                  Imagen <span className="text-red-500">*</span>
                </Label>
                <ImageUploader
                  label="Imagen del Hero"
                  value={formData.image}
                  onChange={(value) => setFormData({ ...formData, image: value })}
                />
                <p className="text-xs text-gray-500">
                  Esta imagen se mostrará en el carousel del hero de la landing page
                </p>
              </div>

              {/* Orden */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>
                    Orden de Visualización <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })
                    }
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Ajuste de Imagen (Object Fit)</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={formData.objectFit}
                    onChange={(e) => setFormData({ ...formData, objectFit: e.target.value })}
                  >
                    <option value="cover">Cover (Llenar espacio, puede cortar)</option>
                    <option value="contain">Contain (Ver completa, puede dejar espacios)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Posición de la Imagen (Object Position)</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={formData.imagePosition}
                  onChange={(e) => setFormData({ ...formData, imagePosition: e.target.value })}
                >
                  <option value="center center">Centro</option>
                  <option value="center top">Centro Arriba (Recomendado para tablets/logos)</option>
                  <option value="center bottom">Centro Abajo</option>
                  <option value="left center">Izquierda</option>
                  <option value="right center">Derecha</option>
                </select>
                <p className="text-xs text-gray-500">
                  Ajusta qué parte de la imagen permanece visible cuando se recorta.
                </p>
              </div>

              {/* Activo/Inactivo */}
              <div className="flex items-center gap-2 pt-2">
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label>Activa (se mostrará en el hero)</Label>
              </div>
            </div>
          </FormSection>

          {/* Vista Previa Simple */}
          {formData.image && (
            <FormSection title="Vista Previa">
              <PreviewCard
                type="advertisement"
                data={{
                  image: formData.image,
                  displayOrder: formData.displayOrder,
                  isActive: formData.isActive,
                  imagePosition: formData.imagePosition,
                  objectFit: formData.objectFit,
                }}
              />
            </FormSection>
          )}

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
