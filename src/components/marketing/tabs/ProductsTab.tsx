"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { Product } from "@/types/membership";
import { useProducts } from "@/hooks/useProducts";
import { useQuotationStore } from "@/stores/quotation-store";
import { useI18n } from "@/hooks/useI18n";

interface ProductsTabProps {
  onContinue: () => void;
  selectedPlanColor?: string;
}

export const ProductsTab: React.FC<ProductsTabProps> = ({
  onContinue,
  selectedPlanColor = "#166099",
}) => {
  const { t } = useI18n();

  // Función helper para normalizar nombres de productos
  const normalizeProductName = (name: string): string => {
    return name
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remover acentos
      .replace(/[^a-z0-9\s-]/g, "") // Remover caracteres especiales
      .replace(/\s+/g, "-") // Reemplazar espacios con guiones
      .replace(/-+/g, "-"); // Reemplazar múltiples guiones con uno solo
  };
  // Usar el store directamente
  const { selectedProducts, toggleProduct, selectedMembership } = useQuotationStore();

  // Usar el color de la membresía seleccionada para los bordes de los cards
  // Priorizar el color del store (selectedMembership) sobre el prop
  const borderColor = selectedMembership?.color || selectedPlanColor;

  // Función para convertir hex a rgba
  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  // Debug: Log cuando cambian los productos seleccionados
  useEffect(() => {
    console.log("ProductsTab - selectedProducts changed:", selectedProducts);
    console.log("ProductsTab - selectedMembership:", selectedMembership?.name);
    console.log("ProductsTab - selectedMembership.color:", selectedMembership?.color);
    console.log("ProductsTab - selectedPlanColor prop:", selectedPlanColor);
    console.log("ProductsTab - borderColor final:", borderColor);
  }, [selectedProducts, selectedMembership, selectedPlanColor, borderColor]);

  // ⭐ Cargar productos dinámicamente desde la API (MISMO HOOK que ProductsSection)
  const { products, isLoading, error } = useProducts();

  // ⭐ Ordenamiento especial de productos
  const sortedProducts = useMemo(() => {
    return products.sort((a, b) => {
      // Prioridad 1: Gestión Empresarial ADM
      if (
        a.name.toLowerCase().includes("gestión empresarial adm") ||
        a.name.toLowerCase().includes("gestion empresarial adm")
      ) {
        return -1;
      }
      if (
        b.name.toLowerCase().includes("gestión empresarial adm") ||
        b.name.toLowerCase().includes("gestion empresarial adm")
      ) {
        return 1;
      }

      // Prioridad 2: Amaxoft Contable Web
      if (a.name.toLowerCase().includes("amaxoft contable web")) {
        return -1;
      }
      if (b.name.toLowerCase().includes("amaxoft contable web")) {
        return 1;
      }

      // Resto de productos en orden alfabético
      return a.name.localeCompare(b.name);
    });
  }, [products]);

  // ⭐ Estado de búsqueda
  const [searchTerm, setSearchTerm] = useState<string>("");

  // ⭐ Lógica de filtrado por búsqueda
  const filteredProducts = useMemo(() => {
    let filtered = sortedProducts;

    // Filtro por texto de búsqueda
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchLower) ||
          product.description.toLowerCase().includes(searchLower) ||
          product.features?.some((feature) => feature.toLowerCase().includes(searchLower))
      );
    }

    return filtered;
  }, [sortedProducts, searchTerm]);

  // ⭐ Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 3;
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString("es-CO")}`;
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          <div className="text-center mb-3">
            <h3 className="text-xl font-bold text-slate-800 mb-1">{t("tabs.products.title")}</h3>
            <p className="text-slate-600 text-sm max-w-2xl mx-auto">
              {t("tabs.products.subtitle")}
            </p>
          </div>

          {/* Campo de búsqueda */}
          <div className="bg-white rounded-xl p-3 shadow-md border border-slate-200 mb-3">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder={t("tabs.products.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset a la primera página al buscar
                }}
                className="w-full pl-8 pr-8 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent transition-all duration-200 text-sm"
              />
              {searchTerm && (
                <button
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Estados de carga */}
          {isLoading && (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amaxoft-blue"></div>
              <span className="ml-3 text-slate-600 text-sm">{t("tabs.products.loading")}</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-800 text-sm">
                {t("tabs.products.loadError")} {error}
              </p>
            </div>
          )}

          {!isLoading && !error && filteredProducts.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 max-w-5xl mx-auto">
              {currentProducts.map((product, index) => {
                const isSelected = selectedProducts.some((p) => p.id === product.id);
                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -5 }}
                    className="relative group cursor-pointer transition-all duration-300"
                    onClick={() => toggleProduct(product)}
                  >
                    <div
                      className={`relative overflow-hidden rounded-2xl p-3 shadow-lg hover:shadow-xl transition-all duration-300 ${
                        isSelected
                          ? "scale-105"
                          : "border-slate-300 bg-gradient-to-br from-slate-50 to-slate-100"
                      }`}
                      style={
                        isSelected
                          ? {
                              border: `3px solid ${borderColor}`,
                              background: `linear-gradient(135deg, ${hexToRgba(borderColor, 0.1)}, ${hexToRgba(borderColor, 0.05)})`,
                            }
                          : {
                              border: "3px solid rgb(226 232 240)",
                            }
                      }
                    >
                      {/* Checkbox de selección */}
                      <div className="absolute top-3 right-3 z-10">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                            isSelected
                              ? "border-white bg-white shadow-lg"
                              : "border-white/50 bg-white/20"
                          }`}
                        >
                          {isSelected && (
                            <Check className="w-3 h-3" style={{ color: borderColor }} />
                          )}
                        </div>
                      </div>

                      {/* Imagen del producto */}
                      <div className="flex justify-center mb-3">
                        <div className="relative w-24 h-24 rounded-lg overflow-hidden shadow-lg group-hover:scale-110 transition-transform duration-300">
                          {product.image ? (
                            <OptimizedImage
                              src={product.image}
                              alt={product.name}
                              fill
                              className="object-cover"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              priority={index < 3}
                              quality={90}
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                              <span className="text-slate-500 text-xs text-center px-2">
                                {t("tabs.products.noImage")}
                              </span>
                            </div>
                          )}
                          {/* Overlay sutil para mejor contraste */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                        </div>
                      </div>

                      {/* Contenido del producto */}
                      <div className="text-center">
                        <h4 className="text-base font-bold text-slate-800 mb-1 group-hover:text-slate-900 transition-colors">
                          {(() => {
                            const normalizedName = normalizeProductName(product.name);
                            const translationKey = `products.names.${normalizedName}`;
                            return t(translationKey, { defaultValue: product.name });
                          })()}
                        </h4>
                        <p className="text-slate-600 text-xs mb-2 leading-relaxed">
                          {(() => {
                            const normalizedName = normalizeProductName(product.name);
                            const translationKey = `products.descriptions.${normalizedName}`;
                            return t(translationKey, { defaultValue: product.description });
                          })()}
                        </p>

                        {/* Precio */}
                        <div className="flex items-center justify-center space-x-1">
                          <span
                            className={`text-lg font-bold ${
                              product.color.includes("amaxoft-blue")
                                ? "text-amaxoft-blue"
                                : "text-amaxoft-red"
                            }`}
                          >
                            {formatPrice(product.basePrice)}
                          </span>
                          <span className="text-slate-600 text-xs">
                            {t("tabs.quotation.units.month")}
                          </span>
                        </div>
                      </div>

                      {/* Efecto de overlay al seleccionar */}
                      {isSelected && (
                        <div
                          className="absolute inset-0 rounded-2xl"
                          style={{
                            background: `linear-gradient(135deg, ${hexToRgba(borderColor, 0.125)}, ${hexToRgba(borderColor, 0.063)})`,
                          }}
                        />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Mensaje cuando no hay resultados */}
          {!isLoading && !error && filteredProducts.length === 0 && (
            <div className="text-center py-8">
              <p className="text-slate-600 text-sm mb-2">{t("tabs.products.noResults")}</p>
              {searchTerm && (
                <button
                  onClick={clearSearch}
                  className="text-sm text-amaxoft-blue hover:text-amaxoft-blue-dark transition-colors"
                >
                  {t("tabs.products.clearSearch")}
                </button>
              )}
            </div>
          )}

          {/* Paginador */}
          {!isLoading && !error && filteredProducts.length > 0 && totalPages > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="flex justify-center mt-3"
            >
              <div className="bg-white rounded-xl p-2 shadow-lg border border-slate-200">
                <div className="flex items-center gap-1">
                  {/* Botón Anterior */}
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all duration-200 ${
                      currentPage === 1
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {t("tabs.products.pagination.previous")}
                  </button>

                  {/* Números de página */}
                  <div className="flex gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-6 h-6 rounded-lg text-xs font-medium transition-all duration-200 ${
                          currentPage === page
                            ? "bg-amaxoft-blue text-white shadow-lg"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  {/* Botón Siguiente */}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all duration-200 ${
                      currentPage === totalPages
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {t("tabs.products.pagination.next")}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="text-center pt-2 border-t border-slate-200 bg-white p-3">
        {selectedProducts.length === 0 && (
          <div className="mb-2 p-2 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-700 font-medium text-xs">
              ⚠️ {t("tabs.products.selectProductWarning")}
            </p>
          </div>
        )}
        <button
          onClick={onContinue}
          disabled={selectedProducts.length === 0}
          className={`px-4 py-1.5 text-sm rounded-lg font-semibold transition-all ${
            selectedProducts.length > 0
              ? "text-white"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
          style={
            selectedProducts.length > 0
              ? {
                  backgroundColor: selectedPlanColor,
                }
              : {}
          }
        >
          {t("tabs.products.continueToServicesWithCount", { count: selectedProducts.length })}
        </button>
      </div>
    </div>
  );
};
