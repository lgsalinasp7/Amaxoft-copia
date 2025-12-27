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
    image: "",
    displayOrder: 0,
    isActive: true,
  });

  useEffect(() => {
    if (advertisement) {
      setFormData({
        image: advertisement.image,
        displayOrder: advertisement.displayOrder || 0,
        isActive: advertisement.isActive,
      });
    } else {
      // Nueva publicidad - empezar con orden 0
      setFormData({
        image: "",
        displayOrder: 0,
        isActive: true,
      });
    }
  }, [advertisement, isOpen]);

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
              <PreviewCard
                type="advertisement"
                data={{
                  image: formData.image,
                  displayOrder: formData.displayOrder,
                  isActive: formData.isActive,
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
