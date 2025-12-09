"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, TrendingUp } from "lucide-react";
import Image from "next/image";
import * as LucideIcons from "lucide-react";

// Hook para obtener la imagen optimizada según el tamaño de pantalla
const useResponsiveImage = (baseImage: string) => {
  const [imageSrc, setImageSrc] = useState(baseImage);

  useEffect(() => {
    const updateImage = () => {
      if (baseImage.includes("publicidad2")) {
        const width = window.innerWidth;
        if (width <= 640) {
          setImageSrc("/optimized/publicidad2_sm.webp");
        } else if (width <= 1024) {
          setImageSrc("/optimized/publicidad2_md.webp");
        } else {
          setImageSrc("/optimized/publicidad2_lg.webp");
        }
      } else {
        setImageSrc(baseImage);
      }
    };

    updateImage();
    window.addEventListener("resize", updateImage);
    return () => window.removeEventListener("resize", updateImage);
  }, [baseImage]);

  return imageSrc;
};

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
  const currentAd = advertisements[currentIndex] || fallbackAdvertisements[0];
  const responsiveImage = useResponsiveImage(currentAd.image);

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

  // Obtener el icono dinámicamente
  const IconComponent = currentAd.icon
    ? (LucideIcons[currentAd.icon as keyof typeof LucideIcons] as React.ComponentType<{
        size?: number;
      }>)
    : ShoppingCart;

  return (
    <section
      id="inicio"
      className="min-h-[50vh] sm:min-h-[60vh] md:min-h-[70vh] lg:min-h-[78vh] xl:min-h-[82vh] w-full overflow-hidden relative flex items-center justify-center pb-6"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      {/* Loading State - Skeleton */}
      {isLoading && (
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-slate-200 to-slate-300 animate-pulse" />
      )}

      {/* Optimized Background Image - Responsive */}
      {!isLoading && (
        <div className="absolute inset-0 z-0">
          <Image
            src={responsiveImage}
            alt={currentAd.title}
            fill
            className="object-cover object-center"
            priority={true}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 100vw"
            quality={85}
            placeholder="blur"
            blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
          />
        </div>
      )}

      {/* Enhanced Dots Indicator - Solo mostrar si hay contenido cargado */}
      {!isLoading && advertisements.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex justify-center space-x-4 z-10">
          {advertisements.map((_, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentIndex(index)}
              className={`relative transition-all duration-300 ${index === currentIndex ? "w-12 h-4" : "w-4 h-4"} rounded-full`}
              style={{
                backgroundColor: index === currentIndex ? "#166099" : "rgba(22, 96, 153, 0.5)",
              }}
            >
              {index === currentIndex && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute inset-0 rounded-full border-2 border-blue-300 shadow-lg"
                />
              )}
            </motion.button>
          ))}
        </div>
      )}
    </section>
  );
};

export default AdvertisementCarousel;
