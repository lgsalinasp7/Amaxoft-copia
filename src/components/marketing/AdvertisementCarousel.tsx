"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, TrendingUp } from "lucide-react";
import Image from "next/image";

interface Advertisement {
  id: number;
  title: string;
  description: string;
  image: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  features: string[];
}

const advertisements: Advertisement[] = [
  {
    id: 1,
    title: "Sistema POS Restaurantes",
    description:
      "Revoluciona tu restaurante con nuestro sistema POS de última generación. Control inteligente de mesas, inventario automatizado y análisis predictivo en tiempo real.",
    image: "/publicidadPpal.png",
    icon: <ShoppingCart size={24} />,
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
    id: 2,
    title: "Contabilidad Empresarial",
    description:
      "Plataforma contable de clase empresarial con automatización completa, cumplimiento fiscal garantizado y reportes ejecutivos en tiempo real.",
    image: "/optimized/publicidad2_lg.jpg",
    icon: <TrendingUp size={24} />,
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
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex === advertisements.length - 1 ? 0 : prevIndex + 1));
    }, 3000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);


  const currentAd = advertisements[currentIndex];

  return (
    <section
      id="inicio"
      className="min-h-[70vh] md:min-h-[78vh] lg:min-h-[82vh] w-full overflow-hidden relative flex items-center justify-center pb-6"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      {/* Optimized Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src={currentAd.image}
          alt={currentAd.title}
          fill
          className="object-cover"
          priority={currentIndex === 0}
          sizes="100vw"
          quality={85}
          placeholder="blur"
          blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
        />
      </div>

      {/* Enhanced Dots Indicator */}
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
    </section>
  );
};

export default AdvertisementCarousel;
