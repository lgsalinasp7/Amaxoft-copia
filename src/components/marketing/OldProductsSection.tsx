"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Package, ShoppingCart, ArrowRight } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { ProductModal } from "./ProductModal";
import { Product } from "@/types/membership";
import { PRODUCTS } from "@/constants/membership";

const products: Product[] = PRODUCTS;

interface ProductsSectionProps {
  onLoginClick?: () => void;
  onRegisterClick?: () => void;
}

export default function ProductsSection({
  onLoginClick,
  onRegisterClick,
}: ProductsSectionProps = {}) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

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

  return (
    <section id="productos" className="py-16 amaxoft-soft relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 amaxoft-gradient-primary rounded-2xl mb-4">
            <Package className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Nuestros Productos</h2>
          <p className="text-lg md:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Descubre nuestra suite completa de soluciones tecnológicas diseñadas para optimizar y
            digitalizar todos los procesos de tu empresa.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ scale: 1.03, y: -10 }}
              className="group cursor-pointer"
              onClick={() => handleProductClick(product)}
            >
              <div
                className={`relative overflow-hidden rounded-3xl bg-white p-8 shadow-lg border border-slate-200/50 hover:border-amaxoft-blue/30 transition-all duration-300 hover:shadow-xl group-hover:shadow-2xl`}
              >
                {/* Imagen del producto */}
                <div className="flex justify-center mb-6">
                  <div className="relative w-48 h-48 rounded-2xl overflow-hidden shadow-lg group-hover:scale-110 transition-transform duration-300">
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
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-amaxoft-blue transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-slate-600 mb-6 leading-relaxed">{product.description}</p>

                  {/* Precio */}
                  <div className="flex items-center justify-center space-x-2 mb-6">
                    <span
                      className={`text-3xl font-bold ${product.color.includes("amaxoft-blue") ? "text-amaxoft-blue" : "text-amaxoft-red"}`}
                    >
                      ${formatPrice(product.basePrice)}
                    </span>
                    <span className="text-slate-600 text-lg">COP/mes</span>
                  </div>

                  {/* Características principales */}
                  <div className="space-y-3 mb-6">
                    {product.features.slice(0, 3).map((feature, featureIndex) => (
                      <div
                        key={featureIndex}
                        className="flex items-center space-x-3 text-sm text-slate-600"
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${product.color.includes("amaxoft-blue") ? "bg-amaxoft-blue" : "bg-amaxoft-red"} flex-shrink-0`}
                        ></div>
                        <span className="text-left">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Botón de acción */}
                  <div className="flex items-center justify-center space-x-2 text-amaxoft-red font-semibold group-hover:text-amaxoft-red-dark transition-colors border border-amaxoft-red/30 rounded-lg px-4 py-2 hover:bg-amaxoft-red/5 transition-all duration-300">
                    <span>Ver detalles</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                {/* Efecto de overlay al hacer hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl"></div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-200 max-w-4xl mx-auto">
            <h3 className="text-3xl font-bold text-slate-800 mb-4">
              ¿Necesitas una solución personalizada?
            </h3>
            <p className="text-slate-600 mb-8 text-lg">
              Nuestros especialistas pueden ayudarte a encontrar la combinación perfecta de
              productos para tu empresa.
            </p>
            <div className="flex justify-center">
              <button
                onClick={() => {
                  // Si hay callbacks de autenticación, redirigir al login
                  if (onLoginClick) {
                    onLoginClick();
                  } else {
                    // Fallback: scroll a membresía
                    scrollToMembership();
                  }
                }}
                className="inline-flex items-center justify-center px-8 py-4 amaxoft-gradient-primary text-white font-semibold rounded-xl hover:opacity-90 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Servicio Personalizado
              </button>
            </div>
          </div>
        </motion.div>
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
