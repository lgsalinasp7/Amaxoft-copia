"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  ShoppingCart,
  ArrowRight,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { ProductModal } from "./ProductModal";
import { Product } from "@/types/membership";
import { useProducts } from "@/hooks/useProducts";
import { ProductsBackgroundDecorations } from "./ProductsSection/ProductsBackgroundDecorations";
import { useQuotationStore } from "@/stores/quotation-store";
import { useI18n } from "@/hooks/useI18n";

interface ProductsSectionProps {
  onLoginClick?: () => void;
  onRegisterClick?: () => void;
}

export default function ProductsSection({
  onLoginClick,
  onRegisterClick,
}: ProductsSectionProps = {}) {
  const { t } = useI18n();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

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
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({
    min: 0,
    max: 1000000,
  });
  const [searchTerm, setSearchTerm] = useState<string>("");
  const { openServicesModal } = useQuotationStore();

  // ⭐ Cargar productos dinámicamente desde la API
  const { products, isLoading, error } = useProducts();

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
  };

  const closeModal = () => {
    setSelectedProduct(null);
  };

  const scrollToMembership = () => {
    const element = document.getElementById("membresia");
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
      });
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString("es-CO");
  };

  // ⭐ Lógica de filtrado y paginación
  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Filtro por texto de búsqueda
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchLower) ||
          product.description.toLowerCase().includes(searchLower) ||
          product.features.some((feature) => feature.toLowerCase().includes(searchLower))
      );
    }

    // Filtro por categoría
    if (selectedCategory !== "all") {
      filtered = filtered.filter((product) => {
        const productCategory = product.category?.toLowerCase();
        const selectedCategoryLower = selectedCategory.toLowerCase();

        // Filtro especial para POS - incluye todos los productos POS
        if (selectedCategoryLower === "pos") {
          return (
            productCategory?.includes("pos") ||
            product.name.toLowerCase().includes("pos") ||
            product.name.toLowerCase().includes("punto de venta")
          );
        }

        // Filtros normales para otras categorías
        return productCategory === selectedCategoryLower;
      });
    }

    // Filtro por rango de precio
    filtered = filtered.filter(
      (product) => product.basePrice >= priceRange.min && product.basePrice <= priceRange.max
    );

    // Ordenamiento especial para filtro "Todos"
    if (selectedCategory === "all") {
      filtered = filtered.sort((a, b) => {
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
    }

    return filtered;
  }, [products, searchTerm, selectedCategory, priceRange]);

  // ⭐ Paginación
  const productsPerPage = 3;
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // ⭐ Categorías específicas para filtros
  const categories = useMemo(() => {
    return ["all", "Gestión Administrativa", "Contabilidad", "POS"];
  }, []);

  // ⭐ Handlers
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1); // Reset a la primera página
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll suave hacia arriba de la sección
    const element = document.getElementById("productos");
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const clearFilters = () => {
    setSelectedCategory("all");
    setPriceRange({ min: 0, max: 1000000 });
    setSearchTerm("");
    setCurrentPage(1);
  };

  return (
    <section id="productos" className="py-16 bg-slate-100 relative overflow-hidden">
      <ProductsBackgroundDecorations />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-3"
        >
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-1">
            {t("products.title")}
          </h2>
          <p className="text-sm text-slate-600 max-w-4xl mx-auto leading-relaxed">
            {t("products.subtitle")}
          </p>
        </motion.div>

        {/* Filtros */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mb-4"
        >
          <div className="bg-white rounded-2xl p-4 shadow-lg border border-slate-200 max-w-4xl mx-auto">
            {/* Campo de búsqueda */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder={t("products.filter.search")}
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1); // Reset a la primera página al buscar
                  }}
                  className="w-full pl-10 pr-10 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent transition-all duration-200 text-sm"
                />
                {searchTerm && (
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setCurrentPage(1);
                    }}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
              {/* Filtros por categoría */}
              <div className="flex flex-wrap gap-2 items-center">
                <div className="flex items-center gap-2 text-slate-600 text-sm font-medium">
                  <Filter className="w-4 h-4" />
                  <span>{t("products.filter.filterBy")}</span>
                </div>
                {categories.map((category) => {
                  const categoryKey =
                    category === "all" ? "all" : category.toLowerCase().replace(/\s+/g, "");
                  const categoryLabel =
                    category === "all"
                      ? t("products.categories.all")
                      : category === "Gestión Administrativa"
                        ? t("products.categories.admin")
                        : category;
                  return (
                    <button
                      key={category}
                      onClick={() => handleCategoryChange(category)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        selectedCategory === category
                          ? "bg-amaxoft-blue text-white shadow-lg"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {categoryLabel}
                    </button>
                  );
                })}
              </div>

              {/* Contador de resultados */}
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-600">
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1
                    ? t("products.results.found")
                    : t("products.results.foundPlural")}
                  {searchTerm && (
                    <span className="text-amaxoft-blue font-medium">
                      {" "}
                      {t("products.results.for")} &ldquo;{searchTerm}&rdquo;
                    </span>
                  )}
                </span>
                {(selectedCategory !== "all" ||
                  priceRange.min > 0 ||
                  priceRange.max < 1000000 ||
                  searchTerm) && (
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all duration-200"
                  >
                    <X className="w-3 h-3" />
                    {t("products.filter.clearFilters")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Estados de carga y error */}
        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amaxoft-blue"></div>
            <span className="ml-4 text-slate-600 text-lg">{t("products.loading")}</span>
          </div>
        )}

        {error && (
          <div className="max-w-2xl mx-auto mb-8">
            <div
              className={`border rounded-xl p-6 ${
                error.includes("datos estáticos")
                  ? "bg-yellow-50 border-yellow-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              <h3
                className={`font-bold text-lg mb-2 ${
                  error.includes("datos estáticos") ? "text-yellow-800" : "text-red-800"
                }`}
              >
                {error.includes("datos estáticos")
                  ? t("products.errors.offlineMode")
                  : `❌ ${t("products.errors.loadError")}`}
              </h3>
              <p className={error.includes("datos estáticos") ? "text-yellow-700" : "text-red-600"}>
                {error}
              </p>
              {error.includes("datos estáticos") && (
                <p className="text-yellow-600 text-sm mt-2">{t("products.errors.offlineDesc")}</p>
              )}
            </div>
          </div>
        )}

        {/* Grid de productos */}
        {!isLoading && currentProducts.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 md:gap-6 items-stretch">
            {currentProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="group cursor-pointer"
                onClick={() => handleProductClick(product)}
              >
                <div
                  className={`relative overflow-hidden rounded-2xl bg-white p-3 shadow-lg border-[3px] border-slate-300 hover:border-amaxoft-blue/80 transition-all duration-300 hover:shadow-xl group-hover:shadow-2xl h-full flex flex-col`}
                >
                  {/* Imagen del producto */}
                  <div className="flex justify-center mb-3">
                    <div className="relative w-40 h-40 rounded-xl overflow-hidden shadow-lg group-hover:scale-105 transition-transform duration-300">
                      <OptimizedImage
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        priority={index < 3} // Priorizar las primeras 3 imágenes
                        quality={90}
                      />
                    </div>
                  </div>

                  {/* Contenido del producto */}
                  <div className="text-center flex-1 flex flex-col">
                    <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-amaxoft-blue transition-colors">
                      {(() => {
                        const normalizedName = normalizeProductName(product.name);
                        const translationKey = `products.names.${normalizedName}`;
                        return t(translationKey, { defaultValue: product.name });
                      })()}
                    </h3>
                    <p className="text-slate-600 mb-2 leading-relaxed text-xs">
                      {(() => {
                        const normalizedName = normalizeProductName(product.name);
                        const translationKey = `products.descriptions.${normalizedName}`;
                        return t(translationKey, { defaultValue: product.description });
                      })()}
                    </p>

                    {/* Precio */}
                    <div className="flex items-center justify-center space-x-2 mb-3">
                      <span
                        className={`text-xl font-bold ${product.color.includes("amaxoft-blue") ? "text-amaxoft-blue" : "text-amaxoft-red"}`}
                      >
                        ${formatPrice(product.basePrice)}
                      </span>
                      <span className="text-slate-600 text-xs">{t("products.priceUnit")}</span>
                    </div>

                    {/* Características principales */}
                    {product.features && product.features.length > 0 ? (
                      <div className="space-y-1 mb-3">
                        {product.features.slice(0, 3).map((feature, featureIndex) => {
                          const normalizedName = normalizeProductName(product.name);
                          const featureKey = `products.features.${normalizedName}.${featureIndex}`;
                          const translatedFeature = t(featureKey, { defaultValue: feature });
                          return (
                            <div
                              key={featureIndex}
                              className="flex items-center space-x-2 text-xs text-slate-600"
                            >
                              <div
                                className={`w-1 h-1 rounded-full ${product.color.includes("amaxoft-blue") ? "bg-amaxoft-blue" : "bg-amaxoft-red"} flex-shrink-0`}
                              ></div>
                              <span className="text-left">{translatedFeature}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="space-y-1 mb-3">
                        <div className="flex items-center space-x-2 text-xs text-slate-400 italic">
                          <div className="w-1 h-1 rounded-full bg-slate-300 flex-shrink-0"></div>
                          <span>
                            {t("products.noFeaturesAvailable", {
                              defaultValue: "Sin características disponibles",
                            })}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Botón de acción */}
                    <div className="flex items-center justify-center space-x-2 text-amaxoft-red font-semibold group-hover:text-amaxoft-red-dark transition-colors border border-amaxoft-red/30 rounded-lg px-2 py-1 hover:bg-amaxoft-red/5 transition-all duration-300 mt-auto text-xs">
                      <span>{t("products.viewDetails")}</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>

                  {/* Efecto de overlay al hacer hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Paginador */}
        {!isLoading && filteredProducts.length > 0 && totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="flex justify-center mt-8"
          >
            <div className="bg-white rounded-2xl p-4 shadow-lg border border-slate-200">
              <div className="flex items-center gap-2">
                {/* Botón Anterior */}
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    currentPage === 1
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  {t("products.pagination.previous")}
                </button>

                {/* Números de página */}
                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition-all duration-200 ${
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
                  className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    currentPage === totalPages
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {t("products.pagination.next")}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Información de página */}
              <div className="text-center mt-3">
                <span className="text-xs text-slate-500">
                  {t("products.pagination.page")} {currentPage} {t("products.pagination.of")}{" "}
                  {totalPages} • {t("products.pagination.showing")} {startIndex + 1}-
                  {Math.min(endIndex, filteredProducts.length)} {t("products.pagination.to")}{" "}
                  {filteredProducts.length} {t("products.pagination.products")}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Estado vacío */}
        {!isLoading && products.length === 0 && !error?.includes("datos estáticos") && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
              <h3 className="text-yellow-800 font-bold text-lg mb-2">
                {t("products.errors.noProductsTitle")}
              </h3>
              <p className="text-yellow-600">{t("products.errors.noProductsDesc")}</p>
            </div>
          </div>
        )}

        {/* Sin resultados de filtro */}
        {!isLoading && products.length > 0 && filteredProducts.length === 0 && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
              <h3 className="text-blue-800 font-bold text-lg mb-2">
                🔍 {t("products.results.noResultsFilter")}
              </h3>
              <p className="text-blue-600 mb-4">{t("products.results.noResultsFilterDesc")}</p>
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200 text-sm font-medium"
              >
                <X className="w-4 h-4" />
                {t("products.filter.clearFilters")}
              </button>
            </div>
          </div>
        )}

        {/* CTA Section */}
        {!isLoading && products.length > 0 && filteredProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-center mt-8"
          >
            <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200 max-w-5xl mx-auto">
              <h3 className="text-2xl font-bold text-slate-800 mb-3">{t("products.cta.title")}</h3>
              <p className="text-slate-600 mb-6 text-base">{t("products.cta.subtitle")}</p>
              <div className="flex justify-center">
                <button
                  onClick={() => {
                    // Abrir modal de servicios con banner informativo
                    openServicesModal(true);
                  }}
                  className="inline-flex items-center justify-center px-6 py-3 amaxoft-gradient-primary text-white font-semibold rounded-lg hover:opacity-90 transition-all duration-200 shadow-lg hover:shadow-xl text-sm"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  {t("products.cta.button")}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Modal de Detalles del Producto */}
      <ProductModal
        selectedProduct={selectedProduct}
        onClose={closeModal}
        onGoToMembership={scrollToMembership}
      />
    </section>
  );
}
