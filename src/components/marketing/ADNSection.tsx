"use client";

import React from "react";
import { motion } from "framer-motion";

const ADNSection: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.4 }}
      whileHover={{
        scale: 1.02,
        y: -5,
      }}
      className="relative group"
    >
      {/* Rectángulo inferior - más largo, sirve como contenedor base */}
      <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 pt-[120px] pb-6 px-8 flex flex-col h-full border-[3px] border-slate-300 group-hover:border-amaxoft-blue/70">
        {/* Título */}
        <h3 className="text-xl md:text-2xl font-bold text-slate-800 text-center mb-3 uppercase tracking-wide">
          ADN
        </h3>

        {/* Contenido */}
        <div className="text-sm md:text-base text-slate-600 leading-relaxed text-left flex-grow">
          <p className="mb-3">
            Nuestra esencia se basa en valores y principios éticos, tecnológicos y culturales,
            siempre enfocados en el beneficio de nuestros clientes y usuarios.
          </p>
          <p className="mb-3">
            <strong className="text-slate-800">Valores:</strong> Innovación, compromiso, calidad y
            trabajo en equipo.
          </p>
          <p>
            <strong className="text-slate-800">Principios:</strong> Adaptabilidad, transparencia,
            excelencia y comunicación efectiva.
          </p>
        </div>
      </div>

      {/* Marco azul superior sobrepuesto - con borde grueso */}
      <div className="absolute top-[-50px] left-1/2 transform -translate-x-1/2 z-10">
        <div className="border-[6px] border-amaxoft-blue shadow-lg">
          {/* Imagen directamente dentro del marco azul */}
          <div className="relative h-36 w-72 overflow-hidden">
            <img
              src="/optimized/ImageAdn_md.webp"
              alt="ADN"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ADNSection;
