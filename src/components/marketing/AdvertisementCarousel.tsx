"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, TrendingUp } from "lucide-react";
import Image from "next/image";
import * as LucideIcons from "lucide-react";

interface Advertisement {
  id: string;
  title: string;
  description: string;
  image: string;
  icon?: string;
  color: string;
  bgColor?: string;
  features: string[];
}

// Fallback advertisements si la API falla
const fallbackAdvertisements: Advertisement[] = [
  {
    id: "1",
    title: "Sistema POS Restaurantes",
    description:
      "Revoluciona tu restaurante con nuestro sistema POS de última generación. Control inteligente de mesas, inventario automatizado y análisis predictivo en tiempo real.",
    image: "/publicidadPpal.png",
    icon: "ShoppingCart",
    color: "#166099",
    bgColor: "linear-gradient(135deg, #166099 0%, #3698d0 100%)",
    features: [
      "Control Inteligente de Mesas",
      "Inventario con IA",
      "Analytics Avanzado",
      "Integración Cloud",
    ],
  },
  {
    id: "2",
    title: "Contabilidad Empresarial",
    description:
      "Plataforma contable de clase empresarial con automatización completa, cumplimiento fiscal garantizado y reportes ejecutivos en tiempo real.",
    image: "/publicidad2.jpg",
    icon: "TrendingUp",
    color: "#cc131c",
    bgColor: "linear-gradient(135deg, #cc131c 0%, #a01824 100%)",
    features: [
      "Automatización Total",
      "Cumplimiento Fiscal",
      "Reportes Ejecutivos",
      "Auditoría Digital",
    ],
  },
];

const AdvertisementCarousel: React.FC = () => {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>(fallbackAdvertisements);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const currentAd = advertisements[currentIndex] || fallbackAdvertisements[0];

  useEffect(() => {
    const loadAdvertisements = async () => {
      try {
        const response = await fetch("/api/advertisements");
        const data = await response.json();
        if (data.success && data.data && data.data.length > 0) {
          setAdvertisements(data.data);
        }
      } catch (error) {
        console.error("Error loading advertisements:", error);
        // Usar fallback si hay error
      } finally {
        setIsLoading(false);
      }
    };

    loadAdvertisements();
  }, []);

  useEffect(() => {
    if (!isAutoPlaying || advertisements.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex === advertisements.length - 1 ? 0 : prevIndex + 1));
    }, 3000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, advertisements.length]);

  // Resetear error de imagen cuando cambia el índice
  useEffect(() => {
    setImageError(false);
  }, [currentIndex]);

  // Obtener el icono dinámicamente
  const IconComponent = currentAd.icon
    ? (LucideIcons[currentAd.icon as keyof typeof LucideIcons] as React.ComponentType<{
        size?: number;
      }>)
    : ShoppingCart;

  return (
    <section
      id="inicio"
      className="min-h-[40vh] sm:min-h-[45vh] md:min-h-[55vh] lg:min-h-[78vh] xl:min-h-[82vh] w-full overflow-hidden relative pb-6"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
      aria-label="Carrusel de anuncios y promociones"
      aria-live="polite"
      aria-atomic="true"
      data-testid="hero-carousel"
    >
      {/* Loading State - Skeleton */}
      {isLoading && (
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-slate-200 to-slate-300 animate-pulse" />
      )}

      {/* Optimized Background Image - Responsive */}
      {!isLoading && (
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-slate-100 to-slate-200">
          {!imageError ? (
            <Image
              src={currentAd.image}
              alt={currentAd.title || "Publicidad"}
              fill
              priority={currentIndex === 0}
              sizes="100vw"
              quality={90}
              className="object-cover"
              style={{
                objectFit: "cover",
                objectPosition: "center",
              }}
              onError={() => {
                // Silently handle error and show fallback
                setImageError(true);
              }}
              onLoad={() => {
                setImageError(false);
              }}
            />
          ) : (
            // Fallback: use first fallback advertisement image
            <Image
              src={fallbackAdvertisements[0].image}
              alt={currentAd.title || "Publicidad"}
              fill
              sizes="100vw"
              quality={90}
              className="object-cover"
              style={{
                objectFit: "cover",
                objectPosition: "center",
              }}
            />
          )}
        </div>
      )}

      {/* Enhanced Dots Indicator - Solo mostrar si hay contenido cargado */}
      {!isLoading && advertisements.length > 1 && (
        <nav
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex justify-center space-x-4 z-10"
          aria-label="Navegación de carrusel"
        >
          {advertisements.map((ad, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentIndex(index)}
              aria-label={`Ir a anuncio ${index + 1}: ${ad.title}`}
              aria-current={index === currentIndex ? "true" : "false"}
              data-testid={`carousel-dot-${index}`}
              className={`relative transition-all duration-300 ${index === currentIndex ? "w-12 h-4" : "w-4 h-4"} rounded-full`}
              style={{
                backgroundColor: index === currentIndex ? "#166099" : "rgba(22, 96, 153, 0.5)",
              }}
            >
              {index === currentIndex && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute inset-0 rounded-full border-2 border-blue-300 shadow-lg"
                  aria-hidden="true"
                />
              )}
            </motion.button>
          ))}
        </nav>
      )}
    </section>
  );
};

export default AdvertisementCarousel;
