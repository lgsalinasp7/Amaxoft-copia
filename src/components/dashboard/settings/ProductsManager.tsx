"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Edit, Trash2, Search, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductFormModal } from "./products/ProductFormModal";
import { toast } from "sonner";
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
  isActive: boolean;
}

export default function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showInactive, setShowInactive] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      // Obtener todos los productos sin límite para el dashboard
      const response = await fetch("/api/products?includeInactive=true&limit=1000");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Response is not JSON");
      }

      const data = await response.json();
      if (data.success) {
        const productsList = data.data?.products || [];
        setProducts(productsList);

        // Log para debugging
        if (process.env.NODE_ENV === "development") {
          console.log(`[ProductsManager] Loaded ${productsList.length} products`);
          const gestionAdm = productsList.find(
            (p: Product) =>
              p.name.toLowerCase().includes("gestión empresarial adm") ||
              p.name.toLowerCase().includes("gestion empresarial adm")
          );
          if (gestionAdm) {
            console.log("[ProductsManager] Found Gestión Empresarial ADM:", gestionAdm);
          } else {
            console.warn("[ProductsManager] Gestión Empresarial ADM not found in database");
          }
        }
      }
    } catch (error) {
      console.error("Error loading products:", error);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleDelete = async (id: string) => {
    if (!id) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/products/${id}`, { method: "DELETE" });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Error desconocido" }));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        toast.success("Producto eliminado", {
          description: "El producto se marcó como inactivo correctamente.",
        });
        await loadProducts();
        setDeleteConfirm({ open: false, id: null });
        // Resetear a la primera página si la página actual quedó vacía
        setCurrentPage(1);
      } else {
        throw new Error(data.error || "No se pudo eliminar el producto");
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      const errorMessage = error instanceof Error ? error.message : "Ocurrió un error inesperado";
      toast.error("Error al eliminar el producto", {
        description: errorMessage,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCreate = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  const handleModalSave = () => {
    loadProducts();
    handleModalClose();
  };

  const filteredProducts = products
    .filter((product) => {
      // Filtrar por búsqueda
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase());

      // Filtrar por estado activo/inactivo
      const matchesStatus = showInactive || product.isActive;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      // Priorizar "Gestión Empresarial ADM" al inicio
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();

      if (aName.includes("gestión empresarial adm") || aName.includes("gestion empresarial adm")) {
        return -1;
      }
      if (bName.includes("gestión empresarial adm") || bName.includes("gestion empresarial adm")) {
        return 1;
      }

      // Luego ordenar por nombre alfabéticamente
      return a.name.localeCompare(b.name);
    });

  // Paginación
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  // Resetear página al cambiar búsqueda
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Función para obtener imagen por defecto basada en nombres reales de productos
  const getDefaultImage = (productName: string) => {
    const nameLower = productName.toLowerCase();

    // Gestión Empresarial ADM
    if (
      nameLower.includes("gestión empresarial adm") ||
      nameLower.includes("gestion empresarial adm")
    ) {
      return "/optimized/adminProduct_md.webp";
    }

    // Amaxoft Contable Web
    if (nameLower.includes("amaxoft contable") || nameLower.includes("contable web")) {
      return "/optimized/contproduct_md.webp";
    }

    // POS Almacén-Tiendas
    if (
      nameLower.includes("pos almacén") ||
      nameLower.includes("pos almacen") ||
      nameLower.includes("almacén-tiendas")
    ) {
      return "/optimized/almacenProduct_md.webp";
    }

    // POS Bar-Restaurante
    if (
      nameLower.includes("pos bar") ||
      nameLower.includes("bar-restaurante") ||
      nameLower.includes("restaurante")
    ) {
      return "/optimized/restProduct_md.webp";
    }

    // POS Comandero
    if (nameLower.includes("comandero")) {
      return "/optimized/ComanderoProduct_md.webp";
    }

    // POS Hostal-Hotel
    if (nameLower.includes("hostal") || nameLower.includes("hotel")) {
      return "/optimized/hostalProduct_md.webp";
    }

    // Por defecto
    return "/optimized/adminProduct_md.webp";
  };

  // Función para obtener color de texto
  const getTextColor = (product: Product) => {
    if (!product.primaryColor) return "text-amaxoft-blue";
    if (product.primaryColor.includes("amaxoft-blue") || product.primaryColor.includes("#166099")) {
      return "text-amaxoft-blue";
    }
    if (product.primaryColor.includes("amaxoft-red") || product.primaryColor.includes("#dc2626")) {
      return "text-amaxoft-red";
    }
    return "text-amaxoft-blue";
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString("es-CO");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestión de Productos</h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">
            Administra el catálogo de productos
          </p>
        </div>
        <Button
          onClick={handleCreate}
          className="w-full sm:w-auto bg-gradient-to-r from-[#166099] to-[#3698d0]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Producto
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="showInactive"
                checked={showInactive}
                onChange={(e) => {
                  setShowInactive(e.target.checked);
                  setCurrentPage(1);
                }}
                className="w-4 h-4 rounded border-gray-300 text-amaxoft-blue focus:ring-amaxoft-blue"
              />
              <Label htmlFor="showInactive" className="text-sm text-gray-600 cursor-pointer">
                Mostrar inactivos
              </Label>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#166099]" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {searchTerm ? "No se encontraron productos" : "No hay productos creados"}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
                {paginatedProducts.map((product) => {
                  const features = product.cardFeatures ? JSON.parse(product.cardFeatures) : [];
                  // Asegurar que siempre tengamos una imagen válida
                  const imageThumbnail = product.imageThumbnail?.trim() || "";
                  const displayImage = imageThumbnail || getDefaultImage(product.name);
                  const textColor = getTextColor(product);

                  return (
                    <div key={product.id} className="relative group">
                      {/* Tarjeta principal - z-[1] */}
                      <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-3 border-[3px] border-slate-300 hover:border-amaxoft-blue/80 flex flex-col h-full relative z-[1]">
                        {/* Badge Inactivo - z-[2] */}
                        {!product.isActive && (
                          <div className="absolute top-3 right-3 z-[2]">
                            <Badge variant="outline" className="bg-gray-100">
                              Inactivo
                            </Badge>
                          </div>
                        )}

                        {/* Imagen del producto - Centrada como en landing page */}
                        <div className="flex justify-center mb-3">
                          <div className="relative w-40 h-40 rounded-xl overflow-hidden shadow-lg group-hover:scale-105 transition-transform duration-300">
                            <OptimizedImage
                              src={displayImage}
                              alt={product.name}
                              fill
                              className="object-cover"
                              sizes="(max-width: 768px) 160px, 160px"
                              quality={90}
                            />
                          </div>
                        </div>

                        {/* Contenido del producto */}
                        <div className="text-center flex-1 flex flex-col">
                          <h3
                            className={`text-base font-bold mb-1 group-hover:${textColor} transition-colors`}
                          >
                            {product.name}
                          </h3>
                          <p className="text-slate-600 mb-2 leading-relaxed text-xs line-clamp-2">
                            {product.description}
                          </p>

                          {/* Precio */}
                          {product.basePrice && (
                            <div className="flex items-center justify-center space-x-2 mb-3">
                              <span className={`text-xl font-bold ${textColor}`}>
                                ${formatPrice(product.basePrice)}
                              </span>
                              <span className="text-slate-600 text-xs">COP/mes</span>
                            </div>
                          )}

                          {/* Características principales */}
                          {features.length > 0 && (
                            <div className="space-y-1 mb-3">
                              {features.slice(0, 3).map((feature: string, featureIndex: number) => (
                                <div
                                  key={featureIndex}
                                  className="flex items-center space-x-2 text-xs text-slate-600"
                                >
                                  <div
                                    className={`w-1 h-1 rounded-full ${textColor.includes("amaxoft-blue") ? "bg-amaxoft-blue" : "bg-amaxoft-red"} flex-shrink-0`}
                                  ></div>
                                  <span className="text-left">{feature}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Botones de acción - Responsivos */}
                          <div className="flex gap-2 mt-auto pt-3">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(product)}
                              className="flex-1 min-w-0"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4 sm:mr-1 flex-shrink-0" />
                              <span className="hidden sm:inline truncate">Editar</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDeleteConfirm({ open: true, id: product.id })}
                              className="text-red-600 hover:text-red-700 flex-shrink-0"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Paginación e información */}
              {filteredProducts.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mt-6">
                  {/* Controles de paginación - solo si hay más de una página */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mb-3">
                      {/* Botón Anterior */}
                      <button
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Anterior
                      </button>

                      {/* Números de página */}
                      <div className="flex gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                              currentPage === page
                                ? "bg-[#166099] text-white shadow-md"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </div>

                      {/* Botón Siguiente */}
                      <button
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Siguiente
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Información de página - siempre visible */}
                  <div className="text-center">
                    <span className="text-xs text-gray-500">
                      {totalPages > 1 ? (
                        <>
                          Página {currentPage} de {totalPages} - Mostrando {startIndex + 1} a{" "}
                          {Math.min(endIndex, filteredProducts.length)} de {filteredProducts.length}{" "}
                          productos
                        </>
                      ) : (
                        <>
                          Mostrando {filteredProducts.length} producto
                          {filteredProducts.length !== 1 ? "s" : ""}
                        </>
                      )}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Modal de Crear/Editar Producto */}
      <ProductFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        product={selectedProduct}
      />

      {/* Dialog de Confirmación de Eliminación */}
      <AlertDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => {
          if (!isDeleting) {
            setDeleteConfirm({ open, id: null });
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción marcará el producto como inactivo. El producto dejará de aparecer en la
              landing page pero permanecerá en el sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm.id && handleDelete(deleteConfirm.id)}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Eliminando...
                </>
              ) : (
                "Eliminar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
