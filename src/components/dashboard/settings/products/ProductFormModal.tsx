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
import { ColorPicker } from "../shared/ColorPicker";
import { FeaturesEditor } from "../shared/FeaturesEditor";
import { ImageUploader } from "../shared/ImageUploader";
import { MultipleImageUploader } from "../shared/MultipleImageUploader";
import { PreviewCard } from "../shared/PreviewCard";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  basePrice?: number;
  stock?: number;
  categoryId: string;
  category?: Category;
  imageThumbnail?: string;
  cardFeatures?: string;
  primaryColor?: string;
  gradientStart?: string;
  gradientEnd?: string;
  cardBackgroundStyle?: string;
  modalTitle?: string;
  modalDescription?: string;
  modalDetailedFeatures?: string;
  modalBenefits?: string;
  modalImageLarge?: string;
  modalImageGallery?: string;
  isActive: boolean;
}

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  product?: Product | null;
}

export function ProductFormModal({ isOpen, onClose, onSave, product }: ProductFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    description: "",
    basePrice: "",
    stock: 0,
    categoryId: "",
    imageThumbnail: "",
    cardFeatures: [] as string[],
    primaryColor: "#166099",
    gradientStart: "",
    gradientEnd: "",
    cardBackgroundStyle: "",
    modalTitle: "",
    modalDescription: "",
    modalDetailedFeatures: [] as string[],
    modalBenefits: [] as string[],
    modalImageLarge: "",
    modalImageGallery: [] as string[],
    isActive: true,
  });

  // Cargar categorías
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await fetch("/api/categories");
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

  // Cargar datos del producto si existe
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        sku: product.sku,
        description: product.description,
        basePrice: product.basePrice?.toString() || "",
        stock: product.stock || 0,
        categoryId: product.categoryId,
        imageThumbnail: product.imageThumbnail || "",
        cardFeatures: product.cardFeatures ? JSON.parse(product.cardFeatures) : [],
        primaryColor: product.primaryColor || "#166099",
        gradientStart: product.gradientStart || "",
        gradientEnd: product.gradientEnd || "",
        cardBackgroundStyle: product.cardBackgroundStyle || "",
        modalTitle: product.modalTitle || "",
        modalDescription: product.modalDescription || "",
        modalDetailedFeatures: product.modalDetailedFeatures
          ? JSON.parse(product.modalDetailedFeatures)
          : [],
        modalBenefits: product.modalBenefits ? JSON.parse(product.modalBenefits) : [],
        modalImageLarge: product.modalImageLarge || "",
        modalImageGallery: product.modalImageGallery ? JSON.parse(product.modalImageGallery) : [],
        isActive: product.isActive,
      });
    } else {
      setFormData({
        name: "",
        sku: "",
        description: "",
        basePrice: "",
        stock: 0,
        categoryId: "",
        imageThumbnail: "",
        cardFeatures: [],
        primaryColor: "#166099",
        gradientStart: "",
        gradientEnd: "",
        cardBackgroundStyle: "",
        modalTitle: "",
        modalDescription: "",
        modalDetailedFeatures: [],
        modalBenefits: [],
        modalImageLarge: "",
        modalImageGallery: [],
        isActive: true,
      });
    }
  }, [product, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Preparar payload, asegurando que las cadenas vacías se conviertan en undefined
      const prepareField = (value: string | string[] | number | boolean | undefined): string | string[] | number | boolean | undefined => {
        if (value === undefined || value === null) return undefined;
        if (typeof value === "string" && value.trim() === "") return undefined;
        if (Array.isArray(value) && value.length === 0) return undefined;
        return value;
      };

      const payload = {
        name: formData.name,
        sku: formData.sku,
        description: formData.description,
        basePrice: parseFloat(formData.basePrice),
        stock: formData.stock,
        categoryId: formData.categoryId,
        imageThumbnail: prepareField(formData.imageThumbnail),
        cardFeatures:
          formData.cardFeatures.length > 0 ? JSON.stringify(formData.cardFeatures) : undefined,
        primaryColor: prepareField(formData.primaryColor),
        gradientStart: prepareField(formData.gradientStart),
        gradientEnd: prepareField(formData.gradientEnd),
        cardBackgroundStyle: prepareField(formData.cardBackgroundStyle),
        modalTitle: prepareField(formData.modalTitle),
        modalDescription: prepareField(formData.modalDescription),
        modalDetailedFeatures:
          formData.modalDetailedFeatures.length > 0
            ? JSON.stringify(formData.modalDetailedFeatures)
            : undefined,
        modalBenefits:
          formData.modalBenefits.length > 0 ? JSON.stringify(formData.modalBenefits) : undefined,
        modalImageLarge: prepareField(formData.modalImageLarge),
        modalImageGallery: prepareField(formData.modalImageGallery),
        isActive: formData.isActive,
      };

      const url = product ? `/api/products/${product.id}` : "/api/products";
      const method = product ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Producto guardado", {
          description: product
            ? "El producto se actualizó correctamente."
            : "El producto se creó correctamente.",
        });
        onSave();
      } else {
        const error = await response.json();
        toast.error("Error al guardar", {
          description: error.error || "No se pudo guardar el producto",
        });
      }
    } catch (error) {
      console.error("Error saving product:", error);
      toast.error("Error al guardar el producto", {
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
          <DialogTitle>{product ? "Editar Producto" : "Nuevo Producto"}</DialogTitle>
          <DialogDescription>
            Completa la información del producto. Los cambios se reflejarán en la landing page.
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
                      placeholder="Ej: Sistema de Gestión Empresarial"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      SKU <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      placeholder="Ej: SGE-2024"
                      required
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>
                      Descripción <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Descripción del producto..."
                      rows={3}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      Precio Base (COP) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="number"
                      value={formData.basePrice}
                      onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                      placeholder="280000"
                      required
                      min="0"
                      step="1000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Stock</Label>
                    <Input
                      type="number"
                      value={formData.stock}
                      onChange={(e) =>
                        setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })
                      }
                      placeholder="0"
                      min="0"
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

            <TabsContent value="card" className="space-y-4">
              <FormSection title="Configuración de la Tarjeta Principal">
                <ColorPicker
                  label="Color Principal"
                  value={formData.primaryColor}
                  onChange={(value) => setFormData({ ...formData, primaryColor: value })}
                />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Gradiente Inicio (Tailwind)</Label>
                    <Input
                      value={formData.gradientStart}
                      onChange={(e) => setFormData({ ...formData, gradientStart: e.target.value })}
                      placeholder="from-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Gradiente Fin (Tailwind)</Label>
                    <Input
                      value={formData.gradientEnd}
                      onChange={(e) => setFormData({ ...formData, gradientEnd: e.target.value })}
                      placeholder="to-blue-700"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Estilo de Fondo de Tarjeta (Tailwind)</Label>
                  <Input
                    value={formData.cardBackgroundStyle}
                    onChange={(e) =>
                      setFormData({ ...formData, cardBackgroundStyle: e.target.value })
                    }
                    placeholder="from-blue-500/20 to-blue-700/10"
                  />
                  <p className="text-xs text-gray-500">Ejemplo: from-blue-500/20 to-blue-700/10</p>
                </div>
                <ImageUploader
                  label="Imagen de la Tarjeta"
                  value={formData.imageThumbnail}
                  onChange={(value) => setFormData({ ...formData, imageThumbnail: value })}
                />
                <FeaturesEditor
                  label="Características Principales"
                  features={formData.cardFeatures}
                  onChange={(features) => setFormData({ ...formData, cardFeatures: features })}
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
                    placeholder="Ej: Sistema de Gestión Empresarial - Solución Completa"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Descripción Extendida</Label>
                  <Textarea
                    value={formData.modalDescription}
                    onChange={(e) => setFormData({ ...formData, modalDescription: e.target.value })}
                    placeholder="Descripción detallada del producto..."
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
                  label="Imagen Grande del Modal"
                  value={formData.modalImageLarge}
                  onChange={(value) => setFormData({ ...formData, modalImageLarge: value })}
                />
                <MultipleImageUploader
                  label="Galería de Imágenes"
                  value={formData.modalImageGallery}
                  onChange={(value) => setFormData({ ...formData, modalImageGallery: value })}
                  folder="products"
                  maxImages={10}
                />
                <p className="text-xs text-gray-500">
                  Puedes subir hasta 10 imágenes. Estas se mostrarán en el modal del producto en la
                  landing page.
                </p>
              </FormSection>
            </TabsContent>

            <TabsContent value="preview" className="space-y-4">
              <FormSection title="Vista Previa">
                <PreviewCard
                  type="product"
                  data={{
                    name: formData.name || "Nombre del producto",
                    price: parseFloat(formData.basePrice) || 0,
                    description: formData.description,
                    features: formData.cardFeatures,
                    image: formData.imageThumbnail,
                    color: formData.primaryColor,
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
              className="amaxoft-gradient-primary"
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
