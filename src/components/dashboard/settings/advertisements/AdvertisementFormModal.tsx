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
import OptimizedImage from "@/components/ui/OptimizedImage";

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
}

interface AdvertisementFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  advertisement?: Advertisement | null;
}

export function AdvertisementFormModal({
  isOpen,
  onClose,
  onSave,
  advertisement,
}: AdvertisementFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    image: "",
    displayOrder: 0,
    isActive: true,
  });

  useEffect(() => {
    if (advertisement) {
      setFormData({
        title: advertisement.title || "",
        image: advertisement.image,
        displayOrder: advertisement.displayOrder || 0,
        isActive: advertisement.isActive,
      });
    } else {
      // Calcular el siguiente orden disponible
      const nextOrder = advertisement ? advertisement.displayOrder : 0;
      setFormData({
        title: "",
        image: "",
        displayOrder: nextOrder,
        isActive: true,
      });
    }
  }, [advertisement, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Campos mínimos requeridos por la API
      const payload = {
        title: formData.title || `Publicidad ${formData.displayOrder}`,
        description: formData.title || `Publicidad ${formData.displayOrder}`,
        image: formData.image,
        icon: undefined,
        color: "#166099", // Color por defecto
        bgColor: undefined,
        features: [], // Array vacío
        displayOrder: formData.displayOrder,
        isActive: formData.isActive,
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
        onSave();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error || "Error al guardar"}`);
      }
    } catch (error) {
      console.error("Error saving advertisement:", error);
      alert("Error al guardar la publicidad");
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
          <FormSection title="Información de la Publicidad">
            <div className="space-y-4">
              {/* Imagen */}
              <div className="space-y-2">
                <Label>
                  Imagen del Hero <span className="text-red-500">*</span>
                </Label>
                <ImageUploader
                  value={formData.image}
                  onChange={(value) => setFormData({ ...formData, image: value })}
                />
                <p className="text-xs text-gray-500">
                  Esta imagen se mostrará en el carousel del hero de la landing page
                </p>
              </div>

              {/* Título (opcional) */}
              <div className="space-y-2">
                <Label>Título (opcional)</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej: Sistema POS Restaurantes"
                />
                <p className="text-xs text-gray-500">
                  Solo para referencia interna y accesibilidad
                </p>
              </div>

              {/* Orden */}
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
                <p className="text-xs text-gray-500">
                  Menor número = aparece primero en el hero. Las imágenes se ordenan de menor a
                  mayor.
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
              <div className="relative w-full h-64 rounded-lg overflow-hidden border-2 border-gray-200 bg-gray-100">
                <OptimizedImage
                  src={formData.image}
                  alt={formData.title || `Publicidad orden ${formData.displayOrder}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  quality={90}
                />
                <div className="absolute top-3 left-3">
                  <Badge className="bg-gradient-to-r from-[#166099] to-[#3698d0] text-white font-bold">
                    Orden: {formData.displayOrder}
                  </Badge>
                </div>
                {!formData.isActive && (
                  <div className="absolute top-3 right-3">
                    <Badge variant="outline" className="bg-gray-100">
                      Inactiva
                    </Badge>
                  </div>
                )}
              </div>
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
