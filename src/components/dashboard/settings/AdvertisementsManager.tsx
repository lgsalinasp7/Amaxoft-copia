"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Edit, Trash2, Search, Loader2 } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AdvertisementFormModal } from "./advertisements/AdvertisementFormModal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Advertisement {
  id: string;
  title: string;
  description: string;
  image: string;
  icon?: string;
  color: string;
  bgColor?: string;
  features: string[];
  displayOrder: number;
  isActive: boolean;
}

export default function AdvertisementsManager() {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAd, setSelectedAd] = useState<Advertisement | null>(null);

  const loadAdvertisements = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/advertisements?includeInactive=true");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Response is not JSON");
      }

      const data = await response.json();
      if (data.success) {
        // Transformar los datos para asegurar que features sea un array
        const transformedAds: Advertisement[] = (data.data || []).map((ad: any): Advertisement => {
          let featuresArray: string[] = [];
          if (Array.isArray(ad.features)) {
            featuresArray = ad.features;
          } else if (typeof ad.features === 'string') {
            try {
              featuresArray = JSON.parse(ad.features);
            } catch (e) {
              console.warn('Error parsing features:', e);
              featuresArray = [];
            }
          }
          
          return {
            id: ad.id,
            title: ad.title,
            description: ad.description,
            image: ad.image,
            icon: ad.icon,
            color: ad.color,
            bgColor: ad.bgColor,
            features: featuresArray,
            displayOrder: ad.displayOrder || 0,
            isActive: ad.isActive !== undefined ? ad.isActive : true,
          };
        });
        setAdvertisements(transformedAds);
      }
    } catch (error) {
      console.error("Error loading advertisements:", error);
      setAdvertisements([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdvertisements();
  }, [loadAdvertisements]);

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/advertisements/${id}`, { method: "DELETE" });
      if (response.ok) {
        await loadAdvertisements();
        setDeleteConfirm({ open: false, id: null });
      }
    } catch (error) {
      console.error("Error deleting advertisement:", error);
    }
  };

  const handleCreate = () => {
    setSelectedAd(null);
    setIsModalOpen(true);
  };

  const handleEdit = (ad: Advertisement) => {
    setSelectedAd(ad);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedAd(null);
  };

  const handleModalSave = () => {
    loadAdvertisements();
    handleModalClose();
  };

  // Ordenar por displayOrder y luego filtrar
  const sortedAds = [...advertisements].sort((a, b) => a.displayOrder - b.displayOrder);
  const filteredAds = sortedAds.filter((ad) =>
    (ad.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
     searchTerm === "")
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Publicidades</h1>
          <p className="text-gray-600 mt-1">
            Administra las publicidades del hero de la landing page
          </p>
        </div>
        <Button
          onClick={handleCreate}
          className="bg-gradient-to-r from-[#166099] to-[#3698d0]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Publicidad
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar publicidades..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#166099]" />
            </div>
          ) : filteredAds.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {searchTerm ? "No se encontraron publicidades" : "No hay publicidades creadas"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              {filteredAds.map((ad) => {
                const displayImage = (ad.image && ad.image.trim() !== "") 
                  ? ad.image 
                  : "/optimized/publicidad1_md.jpg";

                return (
                  <div key={ad.id} className="relative group">
                    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border-2 border-slate-200 hover:border-amaxoft-blue/60 flex flex-col h-full relative">
                      {/* Badge de Orden - Prominente en la esquina superior izquierda */}
                      <div className="absolute top-3 left-3 z-20">
                        <Badge className="bg-gradient-to-r from-[#166099] to-[#3698d0] text-white text-sm font-bold px-3 py-1 shadow-lg">
                          Orden: {ad.displayOrder}
                        </Badge>
                      </div>

                      {/* Badge Inactivo - Esquina superior derecha */}
                      {!ad.isActive && (
                        <div className="absolute top-3 right-3 z-20">
                          <Badge variant="outline" className="bg-gray-100 text-gray-600">
                            Inactiva
                          </Badge>
                        </div>
                      )}

                      {/* Imagen principal */}
                      <div className="relative h-64 bg-gray-100 overflow-hidden">
                        <OptimizedImage
                          src={displayImage}
                          alt={ad.title || `Publicidad ${ad.displayOrder}`}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          quality={90}
                        />
                      </div>

                      {/* Contenido simplificado */}
                      <CardContent className="p-4 flex-1 flex flex-col bg-white">
                        <h3 className="text-lg font-semibold mb-2 text-gray-900">
                          {ad.title || `Publicidad ${ad.displayOrder}`}
                        </h3>

                        {/* Botones de acción */}
                        <div className="flex gap-2 mt-auto pt-3 border-t border-gray-100">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(ad)}
                            className="flex-1"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDeleteConfirm({ open: true, id: ad.id })}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Crear/Editar Publicidad */}
      <AdvertisementFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        advertisement={selectedAd}
      />

      {/* Dialog de Confirmación de Eliminación */}
      <AlertDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm({ open, id: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar publicidad?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción marcará la publicidad como inactiva.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm.id && handleDelete(deleteConfirm.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
