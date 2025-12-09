"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Package, Check, ArrowRight, ShoppingCart, Star, Download, Eye } from "lucide-react";
import Image from "next/image";
import { Product } from "@/types/membership";
import { ProductHero } from "./ProductHero";
import { usePDFGenerator } from "@/hooks/usePDFGenerator";
import { getProductImages, hasProductCarousel } from "@/config/productImages";
import { useI18n } from "@/hooks/useI18n";
import OptimizedImage from "@/components/ui/OptimizedImage";

interface ProductModalProps {
  selectedProduct: Product | null;
  onClose: () => void;
  onGoToMembership: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  selectedProduct,
  onClose,
  onGoToMembership,
}) => {
  const { t } = useI18n();
  const { generatePDF, previewPDF, isGenerating, error } = usePDFGenerator();

  if (!selectedProduct) return null;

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

  const formatPrice = (price: number) => {
    return price.toLocaleString("es-CO");
  };

  const handleGoToMembership = () => {
    onClose();
    onGoToMembership();
  };

  const handleDownloadPDF = async () => {
    await generatePDF(selectedProduct);
  };

  const handlePreviewPDF = async () => {
    await previewPDF(selectedProduct);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-white rounded-3xl w-full max-w-6xl max-h-[95vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
        >
          {/* Header del Modal */}
          <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 p-4 flex justify-between items-center rounded-t-3xl flex-shrink-0">
            <div className="flex items-center space-x-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #166099, #3698d0)" }}
              >
                <Package className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {selectedProduct.detailedSpecs.title}
                </h2>
                <p className="text-slate-600 text-sm">
                  {t("modal.product.subtitle", {
                    defaultValue: "Conoce todas las características y beneficios",
                  })}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors duration-200 flex items-center space-x-2 text-sm"
            >
              <span>{t("modal.product.close", { defaultValue: "Cerrar" })}</span>
            </button>
          </div>

          {/* Contenido del Modal */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4">
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Columna Izquierda - Información del Producto */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6 }}
                  className="space-y-4"
                >
                  {/* Hero de Imágenes del Producto */}
                  <div className="relative rounded-xl shadow-lg bg-gradient-to-br from-white to-gray-50 min-h-[320px] max-h-[480px] aspect-video">
                    {selectedProduct.modalImageGallery &&
                    selectedProduct.modalImageGallery.length > 0 ? (
                      <ProductHero
                        images={selectedProduct.modalImageGallery}
                        productName={selectedProduct.name}
                        className="h-full w-full"
                      />
                    ) : hasProductCarousel(selectedProduct.id) ? (
                      <ProductHero
                        images={getProductImages(selectedProduct.id).images}
                        productName={selectedProduct.name}
                        className="h-full w-full"
                      />
                    ) : (
                      <div
                        className={`relative w-full h-full rounded-xl overflow-hidden bg-gradient-to-br ${selectedProduct.bgColor} p-6 shadow-lg flex items-center justify-center`}
                      >
                        <div className="relative w-full h-full flex items-center justify-center">
                          {(() => {
                            const imageSrc =
                              selectedProduct.image || selectedProduct.detailedSpecs.image || "";
                            if (process.env.NODE_ENV === "development") {
                              console.log(
                                `[ProductModal] Rendering image for "${selectedProduct.name}":`,
                                {
                                  productImage: selectedProduct.image,
                                  detailedSpecsImage: selectedProduct.detailedSpecs.image,
                                  finalImageSrc: imageSrc,
                                }
                              );
                            }
                            return imageSrc ? (
                              <OptimizedImage
                                src={imageSrc}
                                alt={selectedProduct.name}
                                width={400}
                                height={400}
                                className="drop-shadow-lg max-w-full max-h-full"
                                priority
                                quality={90}
                                objectFit="contain"
                                style={{ objectFit: "contain" }}
                              />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center bg-slate-100 rounded-xl">
                                <div className="text-center p-4">
                                  <Package className="w-16 h-16 text-slate-400 mx-auto mb-2" />
                                  <p className="text-slate-500 text-sm">
                                    {t("modal.product.noImage", {
                                      defaultValue: "Imagen no disponible",
                                    })}
                                  </p>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Precio y Descripción */}
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-4 border border-slate-200">
                    <div className="text-center mb-3">
                      <span className="text-3xl font-bold text-amaxoft-blue">
                        ${formatPrice(selectedProduct.basePrice)}
                      </span>
                      <span className="text-slate-600 text-sm ml-2">COP/mes</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-2">
                      {t("modal.product.description", { defaultValue: "Descripción" })}
                    </h3>
                    <p className="text-slate-600 leading-relaxed text-sm">
                      {selectedProduct.detailedSpecs.description}
                    </p>
                  </div>
                </motion.div>

                {/* Columna Derecha - Características y Beneficios */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="space-y-4"
                >
                  {/* Características */}
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
                      <Check className="w-5 h-5 text-green-600 mr-2" />
                      {t("modal.product.features", { defaultValue: "Características Principales" })}
                    </h3>
                    <div className="space-y-2">
                      {selectedProduct.detailedSpecs.features &&
                      selectedProduct.detailedSpecs.features.length > 0 ? (
                        selectedProduct.detailedSpecs.features.map((feature, index) => {
                          const normalizedName = normalizeProductName(selectedProduct.name);
                          const featureKey = `products.features.${normalizedName}.${index}`;
                          const translatedFeature = t(featureKey, { defaultValue: feature });
                          return (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                              className="flex items-start space-x-2 p-2 bg-white rounded-lg shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
                            >
                              <div
                                className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                                style={{
                                  backgroundColor: `${selectedProduct.color.split(" ")[1] || "#166099"}20`,
                                }}
                              >
                                <Check
                                  className="w-3 h-3"
                                  style={{
                                    color: selectedProduct.color.split(" ")[1] || "#166099",
                                  }}
                                />
                              </div>
                              <span className="text-slate-700 text-sm leading-relaxed">
                                {translatedFeature}
                              </span>
                            </motion.div>
                          );
                        })
                      ) : (
                        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-center">
                          <p className="text-slate-500 text-sm italic">
                            {t("products.noFeaturesAvailable", {
                              defaultValue: "Sin características disponibles",
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Footer del Modal */}
          <div className="border-t border-slate-200 p-4 bg-slate-50 flex-shrink-0">
            {/* Mensaje de error si existe */}
            {error && (
              <div className="mb-3 p-2 bg-red-100 border border-red-300 rounded-lg text-red-700 text-xs">
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <motion.button
                onClick={handleGoToMembership}
                className="px-6 py-2 text-sm rounded-lg font-semibold text-white bg-slate-800 hover:bg-slate-900 shadow-lg hover:shadow-xl transition-all flex items-center justify-center space-x-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>
                  {t("modal.product.viewMembershipPlans", {
                    defaultValue: "Ver Planes de Membresía",
                  })}
                </span>
              </motion.button>

              <motion.button
                onClick={handleDownloadPDF}
                disabled={isGenerating}
                className="px-6 py-2 text-sm rounded-lg font-semibold text-white bg-red-600 hover:bg-red-700 shadow-lg hover:shadow-xl transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Download className="w-4 h-4" />
                <span>
                  {isGenerating
                    ? t("modal.product.generatingPDF", { defaultValue: "Generando..." })
                    : t("modal.product.downloadPDF", { defaultValue: "Descargar PDF" })}
                </span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
