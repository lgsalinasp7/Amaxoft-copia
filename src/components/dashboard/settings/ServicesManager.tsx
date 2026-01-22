"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Edit, Trash2, Search, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ServiceFormModal } from "./services/ServiceFormModal";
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

interface ServiceCategory {
  id: string;
  name: string;
  description?: string;
  image?: string;
  color?: string;
  icon?: string;
}

interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  pricingType: string;
  categoryId: string;
  category?: ServiceCategory;
  isActive: boolean;
}

export default function ServicesManager() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [categoryPages, setCategoryPages] = useState<Record<string, number>>({});
  const itemsPerPage = 6;

  const loadServices = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/services?includeInactive=true");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Response is not JSON");
      }

      const data = await response.json();
      if (data.success) {
        setCategories(data.data || []);
        const allServices: Service[] = [];
        data.data.forEach((cat: any) => {
          cat.items.forEach((item: any) => {
            allServices.push({
              ...item,
              categoryId: cat.id,
              category: {
                id: cat.id,
                name: cat.name,
                description: cat.description,
                image: cat.image,
                color: cat.color,
                icon: cat.icon,
              },
            });
          });
        });
        setServices(allServices);
      }
    } catch (error) {
      console.error("Error loading services:", error);
      setCategories([]);
      setServices([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/services/${id}`, { method: "DELETE" });
      if (response.ok) {
        await loadServices();
        setDeleteConfirm({ open: false, id: null });
      }
    } catch (error) {
      console.error("Error deleting service:", error);
    }
  };

  const handleCreate = () => {
    setSelectedService(null);
    setIsModalOpen(true);
  };

  const handleEdit = (service: Service) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedService(null);
  };

  const handleModalSave = () => {
    loadServices();
    handleModalClose();
  };

  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Resetear páginas al cambiar búsqueda
  useEffect(() => {
    setCategoryPages({});
  }, [searchTerm]);

  // Helper para obtener la página actual de una categoría
  const getCategoryPage = (categoryId: string) => categoryPages[categoryId] || 1;
  const setCategoryPage = (categoryId: string, page: number) => {
    setCategoryPages((prev) => ({ ...prev, [categoryId]: page }));
  };

  // Función para obtener imagen por defecto basada en el nombre de la categoría
  const getFallbackImage = (categoryName: string): string => {
    const nameLower = categoryName.toLowerCase();
    if (nameLower.includes("soporte")) return "/optimized/soportes1_md.webp";
    if (nameLower.includes("profesional")) return "/optimized/profesionales1_md.webp";
    if (nameLower.includes("capacita")) return "/optimized/entrenamiento1_md.webp";
    return "/optimized/soportes1_md.webp";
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestión de Servicios</h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">
            Administra los servicios disponibles por categoría
          </p>
        </div>
        <Button
          onClick={handleCreate}
          className="w-full sm:w-auto bg-gradient-to-r from-[#166099] to-[#3698d0]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Servicio
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar servicios..."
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
          ) : (
            <div className="space-y-6 mt-6">
              {categories.map((category) => {
                const categoryServices = filteredServices.filter(
                  (s) => s.categoryId === category.id
                );
                if (categoryServices.length === 0 && searchTerm) return null;

                const displayImage = category.image || getFallbackImage(category.name);
                const categoryColor = category.color || "#166099";

                // Paginación por categoría
                const currentCatPage = getCategoryPage(category.id);
                const totalCatPages = Math.ceil(categoryServices.length / itemsPerPage);
                const startIdx = (currentCatPage - 1) * itemsPerPage;
                const endIdx = startIdx + itemsPerPage;
                const paginatedCatServices = categoryServices.slice(startIdx, endIdx);

                return (
                  <div key={category.id} className="border rounded-lg p-4 relative z-[1]">
                    <h3 className="text-lg font-semibold mb-4">{category.name}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {categoryServices.length === 0 ? (
                        <div className="col-span-full text-center py-8 text-gray-500">
                          No hay servicios en esta categoría
                        </div>
                      ) : (
                        paginatedCatServices.map((service) => (
                          <div key={service.id} className="relative group">
                            {/* Tarjeta principal - z-[1] */}
                            <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-4 border-[3px] border-slate-300 hover:border-amaxoft-blue/80 flex flex-col h-full relative z-[1]">
                              {/* Badge Inactivo - z-[2] */}
                              {!service.isActive && (
                                <div className="absolute top-3 right-3 z-[2]">
                                  <Badge variant="outline" className="bg-gray-100">
                                    Inactivo
                                  </Badge>
                                </div>
                              )}

                              {/* Contenido del servicio */}
                              <div className="flex-1 flex flex-col">
                                <h4 className="font-semibold text-lg mb-2">{service.name}</h4>
                                {service.description && (
                                  <p className="text-sm text-gray-600 mb-3 line-clamp-2 flex-1">
                                    {service.description}
                                  </p>
                                )}
                                <p className="text-lg font-bold mt-auto text-[#166099] mb-3">
                                  {formatPrice(service.price, service.pricingType)}
                                </p>

                                {/* Botones de acción - Responsivos */}
                                <div className="flex gap-2 mt-auto">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleEdit(service)}
                                    className="flex-1 min-w-0"
                                    title="Editar"
                                  >
                                    <Edit className="w-4 h-4 sm:mr-1 flex-shrink-0" />
                                    <span className="hidden sm:inline truncate">Editar</span>
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setDeleteConfirm({ open: true, id: service.id })}
                                    className="text-red-600 hover:text-red-700 flex-shrink-0"
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Paginación e información por categoría */}
                    {categoryServices.length > 0 && (
                      <div className="bg-gray-50 rounded-lg p-3 mt-4">
                        {/* Controles de paginación - solo si hay más de una página */}
                        {totalCatPages > 1 && (
                          <div className="flex items-center justify-center gap-2 mb-2">
                            {/* Botón Anterior */}
                            <button
                              onClick={() =>
                                setCategoryPage(category.id, Math.max(1, currentCatPage - 1))
                              }
                              disabled={currentCatPage === 1}
                              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <ChevronLeft className="w-3 h-3" />
                              Ant
                            </button>

                            {/* Números de página */}
                            <div className="flex gap-1">
                              {Array.from({ length: totalCatPages }, (_, i) => i + 1).map(
                                (page) => (
                                  <button
                                    key={page}
                                    onClick={() => setCategoryPage(category.id, page)}
                                    className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${
                                      currentCatPage === page
                                        ? "bg-[#166099] text-white shadow-md"
                                        : "bg-white text-gray-600 hover:bg-gray-200 border border-gray-200"
                                    }`}
                                  >
                                    {page}
                                  </button>
                                )
                              )}
                            </div>

                            {/* Botón Siguiente */}
                            <button
                              onClick={() =>
                                setCategoryPage(
                                  category.id,
                                  Math.min(totalCatPages, currentCatPage + 1)
                                )
                              }
                              disabled={currentCatPage === totalCatPages}
                              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Sig
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        )}

                        {/* Información - siempre visible */}
                        <div className="text-center">
                          <span className="text-xs text-gray-500">
                            {totalCatPages > 1 ? (
                              <>
                                {startIdx + 1}-{Math.min(endIdx, categoryServices.length)} de{" "}
                                {categoryServices.length} servicios
                              </>
                            ) : (
                              <>
                                Mostrando {categoryServices.length} servicio
                                {categoryServices.length !== 1 ? "s" : ""}
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Crear/Editar Servicio */}
      <ServiceFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        service={selectedService}
      />

      {/* Dialog de Confirmación de Eliminación */}
      <AlertDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm({ open, id: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar servicio?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción marcará el servicio como inactivo.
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
