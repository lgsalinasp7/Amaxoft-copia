"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";

interface DiamondDecorationProps {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}

const DiamondDecoration: React.FC<DiamondDecorationProps> = ({ position }) => {
  const getPositionClasses = () => {
    switch (position) {
      case "top-left":
        return "top-0 left-0 -translate-x-1/2 -translate-y-1/2";
      case "top-right":
        return "top-0 right-0 translate-x-1/2 -translate-y-1/2";
      case "bottom-left":
        return "bottom-0 left-0 translate-x-8 translate-y-8";
      case "bottom-right":
        return "bottom-0 right-0 -translate-x-8 translate-y-8";
      default:
        return "";
    }
  };

  const getImageClasses = () => {
    switch (position) {
      case "bottom-left":
        return "scale-100";
      case "bottom-right":
        return "scale-100 scale-x-[-1]"; // Flip horizontalmente para la derecha
      default:
        return "scale-100";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className={`absolute z-0 w-[400px] h-[300px] transform-gpu pointer-events-none ${getPositionClasses()}`}
    >
      {/* Imagen pieza01.png como fondo decorativo */}
      <div className={`relative w-full h-full ${getImageClasses()}`}>
        <Image
          src="/optimized/pieza01_lg.webp"
          alt="Decoración geométrica"
          fill
          className="object-contain opacity-15"
          sizes="(max-width: 768px) 300px, 400px"
          priority={false}
        />
      </div>

      {/* Capa adicional de formas geométricas muy sutiles */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Formas adicionales dispersas - muy sutiles */}
        <div className="absolute top-8 left-8 w-3 h-3 bg-amaxoft-blue/15 rotate-45 rounded-sm"></div>
        <div className="absolute top-16 right-12 w-2 h-2 bg-amaxoft-blue/20 rotate-45 rounded-sm"></div>
        <div className="absolute bottom-12 left-16 w-4 h-4 bg-amaxoft-red/18 rotate-45 rounded-sm"></div>
        <div className="absolute bottom-6 right-8 w-2 h-2 bg-amaxoft-blue/25 rotate-45 rounded-sm"></div>
      </div>
    </motion.div>
  );
};

export default DiamondDecoration;
