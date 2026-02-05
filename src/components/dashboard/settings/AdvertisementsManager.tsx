"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Edit, Trash2, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  imagePosition?: string;
  objectFit?: string;
}

export default function AdvertisementsManager() {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 6, // Mostrar 6 por página (2 filas de 3)
    total: 0,
    totalPages: 1,
    hasMore: false,
    hasPrev: false,
  });

  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAd, setSelectedAd] = useState<Advertisement | null>(null);

  const loadAdvertisements = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/advertisements?includeInactive=true&page=${page}&limit=${pagination.limit}`
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        if (data.success) {
          // Transformar los datos para asegurar que features sea un array
          const adsData = Array.isArray(data.data) ? data.data : [];
          const transformedAds: Advertisement[] = adsData.map(
            (ad: Record<string, unknown>): Advertisement => {
              let featuresArray: string[] = [];
              if (Array.isArray(ad.features)) {
                featuresArray = ad.features as string[];
              } else if (typeof ad.features === "string") {
                try {
                  featuresArray = JSON.parse(ad.features);
                } catch (e) {
                  console.warn("Error parsing features:", e);
                  featuresArray = [];
                }
              }

              return {
                id: ad.id as string,
                title: (ad.title as string) || "",
                description: (ad.description as string) || "",
                image: (ad.image as string) || "",
                icon: ad.icon as string | undefined,
                color: (ad.color as string) || "#166099",
                bgColor: ad.bgColor as string | undefined,
                features: featuresArray,
                displayOrder: (ad.displayOrder as number) || 0,
                isActive: ad.isActive !== undefined ? (ad.isActive as boolean) : true,
                imagePosition: (ad.imagePosition as string) || "center center",
                objectFit: (ad.objectFit as string) || "cover",
              };
            }
          );

          setAdvertisements(transformedAds);

          if (data.pagination) {
            setPagination({
              page: data.pagination.page,
              limit: data.pagination.limit,
              total: data.pagination.total,
              totalPages: data.pagination.totalPages,
              hasMore: data.pagination.hasMore,
              hasPrev: data.pagination.hasPrev,
            });
          }
        } else {
          console.error("Error en respuesta de API:", data);
          setAdvertisements([]);
        }
      } catch (error) {
        console.error("Error loading advertisements:", error);
        setAdvertisements([]);
      } finally {
        setIsLoading(false);
      }
    },
    [pagination.limit]
  );

  useEffect(() => {
    loadAdvertisements(1);
  }, [loadAdvertisements]);

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/advertisements/${id}`, { method: "DELETE" });
      if (response.ok) {
        await loadAdvertisements(pagination.page);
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
    loadAdvertisements(pagination.page);
    handleModalClose();
  };

  const handlePrevPage = () => {
    if (pagination.hasPrev) {
      loadAdvertisements(pagination.page - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination.hasMore) {
      loadAdvertisements(pagination.page + 1);
    }
  };

  // Ordenar por displayOrder (el backend ya envía ordenados, pero por seguridad)
  const sortedAds = [...advertisements].sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestión de Publicidades</h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">
            Administra las publicidades del hero de la landing page ({pagination.total} en total)
          </p>
        </div>
        <Button onClick={handleCreate} className="w-full sm:w-auto amaxoft-gradient-primary">
          <Plus className="w-4 h-4 mr-2" />
          Nueva Publicidad
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : sortedAds.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No hay publicidades creadas</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sortedAds.map((ad) => {
                  const displayImage =
                    ad.image && ad.image.trim() !== "" ? ad.image : "/optimized/publicidad1_md.jpg";

                  return (
                    <div key={ad.id} className="relative group">
                      <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border-2 border-slate-200 hover:border-amaxoft-blue/60 flex flex-col h-full relative">
                        {/* Badge de Orden - Prominente en la esquina superior izquierda */}
                        <div className="absolute top-3 left-3 z-20">
                          <Badge className="amaxoft-gradient-primary text-white text-sm font-bold px-3 py-1 shadow-lg">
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
                            className="group-hover:scale-105 transition-transform duration-300"
                            style={{
                              objectFit: (ad.objectFit as any) || "cover",
                              objectPosition: ad.imagePosition || "center center",
                            }}
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            quality={90}
                          />
                        </div>

                        {/* Contenido simplificado */}
                        <CardContent className="p-4 flex-1 flex flex-col bg-white">
                          <h3 className="text-lg font-semibold mb-2 text-gray-900">
                            {ad.title || `Publicidad ${ad.displayOrder}`}
                          </h3>

                          {/* Botones de acción - Responsivos */}
                          <div className="flex gap-2 mt-auto pt-3 border-t border-gray-100">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(ad)}
                              className="flex-1 min-w-0"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4 sm:mr-1 flex-shrink-0" />
                              <span className="hidden sm:inline truncate">Editar</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDeleteConfirm({ open: true, id: ad.id })}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                              title="Eliminar"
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

              {/* Controles de Paginación */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-8 pt-6 border-t border-gray-100">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrevPage}
                    disabled={!pagination.hasPrev}
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Anterior
                  </Button>
                  <span className="text-sm font-medium text-gray-600">
                    Página {pagination.page} de {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={!pagination.hasMore}
                  >
                    Siguiente
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Modal de Crear/Editar Publicidad */}
      <AdvertisementFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        advertisement={selectedAd}
        suggestedOrder={pagination.total + 1}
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
