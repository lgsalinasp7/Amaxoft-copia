"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";

interface AboutUsCardProps {
  image: string;
  title: string;
  content: string;
  delay?: number;
  isLongContent?: boolean;
  useScroll?: boolean;
}

const AboutUsCard: React.FC<AboutUsCardProps> = ({
  image,
  title,
  content,
  delay = 0,
  isLongContent = false,
  useScroll = false,
}) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 30,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.8,
        delay: delay,
      }}
      whileHover={{
        scale: 1.02,
        y: -5,
      }}
      className="relative group"
    >
      {/* Rectángulo inferior - más largo, sirve como contenedor base */}
      <div
        className={`bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 pt-[160px] sm:pt-[170px] md:pt-[150px] pb-10 sm:pb-8 px-6 sm:px-8 flex flex-col h-full border-[3px] border-slate-300 group-hover:border-amaxoft-blue/70 ${useScroll ? "overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent hover:scrollbar-thumb-slate-400" : "overflow-hidden"}`}
      >
        {/* Título */}
        <h3 className="text-xl md:text-2xl font-bold text-slate-800 text-center mb-3 uppercase tracking-wide">
          {title}
        </h3>

        {/* Contenido descriptivo */}
        <p
          className={`text-sm md:text-base text-slate-600 leading-relaxed text-left flex-grow ${useScroll ? "overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent hover:scrollbar-thumb-slate-400" : "overflow-hidden"}`}
        >
          {content}
        </p>
      </div>

      {/* Marco azul superior sobrepuesto - con borde grueso */}
      <div className="absolute top-[-70px] sm:top-[-75px] md:top-[-65px] left-1/2 transform -translate-x-1/2 z-10">
        <div className="border-[6px] border-amaxoft-blue shadow-lg">
          {/* Imagen directamente dentro del marco azul */}
          <div className="relative h-32 w-64 sm:h-36 sm:w-72 md:h-32 md:w-64 overflow-hidden">
            <Image
              src={image}
              alt={title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AboutUsCard;
