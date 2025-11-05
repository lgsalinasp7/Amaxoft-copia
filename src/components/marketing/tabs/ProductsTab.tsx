"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { Product } from "@/types/membership";
import { useProducts } from "@/hooks/useProducts";
import { useQuotationStore } from "@/stores/quotation-store";

interface ProductsTabProps {
  onContinue: () => void;
  selectedPlanColor?: string;
}

export const ProductsTab: React.FC<ProductsTabProps> = ({
  onContinue,
  selectedPlanColor = "#166099",
}) => {
  // Usar el store directamente
  const { selectedProducts, toggleProduct, selectedMembership } = useQuotationStore();

  // Debug: Log cuando cambian los productos seleccionados
  useEffect(() => {
    console.log("ProductsTab - selectedProducts changed:", selectedProducts);
    console.log("ProductsTab - selectedMembership:", selectedMembership?.name);
  }, [selectedProducts, selectedMembership]);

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

  // ⭐ Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 3;
  const totalPages = Math.ceil(sortedProducts.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const currentProducts = sortedProducts.slice(startIndex, endIndex);

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString("es-CO")}`;
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          <div className="text-center">
            <h3 className="text-xl font-bold text-slate-800 mb-1">Selecciona tus Productos</h3>
            <p className="text-slate-600 text-sm max-w-2xl mx-auto">
              Elige los sistemas de software que tu negocio necesita.
            </p>
          </div>

          {/* Estados de carga */}
          {isLoading && (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amaxoft-blue"></div>
              <span className="ml-3 text-slate-600 text-sm">Cargando productos...</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-800 text-sm">Error al cargar productos: {error}</p>
            </div>
          )}

          {!isLoading && !error && sortedProducts.length > 0 && (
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
                    className={`relative group cursor-pointer transition-all duration-300 ${
                      isSelected ? "ring-offset-2" : "hover:ring-offset-2"
                    }`}
                    style={
                      isSelected
                        ? {
                            outline: `2px solid ${selectedPlanColor}`,
                            outlineOffset: "2px",
                          }
                        : {}
                    }
                    onClick={() => toggleProduct(product)}
                  >
                    <div
                      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 p-3 shadow-lg hover:shadow-xl transition-all duration-300 border-[3px] ${
                        isSelected ? "scale-105 border-amaxoft-blue" : "border-slate-300"
                      }`}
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
                            <Check className="w-3 h-3" style={{ color: selectedPlanColor }} />
                          )}
                        </div>
                      </div>

                      {/* Imagen del producto */}
                      <div className="flex justify-center mb-3">
                        <div className="relative w-24 h-24 rounded-lg overflow-hidden shadow-lg group-hover:scale-110 transition-transform duration-300">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                          {/* Overlay sutil para mejor contraste */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                        </div>
                      </div>

                      {/* Contenido del producto */}
                      <div className="text-center">
                        <h4 className="text-base font-bold text-slate-800 mb-1 group-hover:text-slate-900 transition-colors">
                          {product.name}
                        </h4>
                        <p className="text-slate-600 text-xs mb-2 leading-relaxed">
                          {product.description}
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
                          <span className="text-slate-600 text-xs">COP/mes</span>
                        </div>
                      </div>

                      {/* Efecto de overlay al seleccionar */}
                      {isSelected && (
                        <div
                          className="absolute inset-0 rounded-2xl"
                          style={{
                            background: `linear-gradient(135deg, ${selectedPlanColor}20, ${selectedPlanColor}10)`,
                          }}
                        />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Paginador */}
          {!isLoading && !error && sortedProducts.length > 0 && totalPages > 1 && (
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
                    Anterior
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
                    Siguiente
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
              ⚠️ Por favor selecciona al menos un producto antes de continuar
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
          Siguiente: Ver Cotización ({selectedProducts.length} seleccionados)
        </button>
      </div>
    </div>
  );
};
