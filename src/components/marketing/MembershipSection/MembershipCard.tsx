"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { CheckCircle } from "lucide-react";

interface MembershipCardProps {
  id: string;
  iconImage: string;
  title: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  buttonText: string;
  buttonColor: string;
  textColor: string;
  delay: number;
  ribbon?: {
    text: string;
    bgColor: string;
  };
  borderColor?: string;
  popular?: boolean;
  discount?: number;
  color: string;
  bgGradient: string;
  onClick?: () => void;
}

export const MembershipCard: React.FC<MembershipCardProps> = ({
  iconImage,
  title,
  price,
  period,
  description,
  features,
  buttonText,
  buttonColor,
  textColor,
  delay,
  ribbon,
  borderColor,
  popular = false,
  color,
  bgGradient,
  onClick,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{
        scale: 1.01,
        y: -3,
      }}
      className="relative group"
    >
      {/* Borde especial */}
      {borderColor && (
        <div className={`absolute inset-0 border-2 ${borderColor} rounded-2xl z-5`}></div>
      )}

      {/* Badge "Más Popular" */}
      {popular && (
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-30">
          <span className="bg-amaxoft-red text-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-lg">
            Más Popular
          </span>
        </div>
      )}

      {/* Tarjeta principal - Clickable */}
      <div
        onClick={onClick}
        className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 pt-[105px] pb-4 px-12 flex flex-col h-[460px] relative z-10 border-[3px] border-slate-300 group-hover:border-amaxoft-blue/70 cursor-pointer"
      >
        {/* Icono */}
        <div className="absolute top-[-35px] left-1/2 transform -translate-x-1/2 z-20">
          <div
            className="border-2 shadow-lg group-hover:shadow-xl transition-shadow duration-300 relative"
            style={{ borderColor: color }}
          >
            <div className="relative h-28 w-56 overflow-hidden">
              <Image
                src={iconImage}
                alt={title}
                fill
                sizes="(max-width: 768px) 224px, 224px"
                priority
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>
        </div>

        {/* Logo específico de la membresía */}
        <div className="flex items-center justify-center mb-1 -mt-4">
          <div className="rounded-2xl flex items-center justify-center shadow-lg w-14 h-14 bg-white/90">
            {title === "PRO" || title.includes("PRO") ? (
              <Image
                src="/optimized/estrella_sm.webp"
                alt="Icono Pro"
                width={56}
                height={56}
                className="w-14 h-14 object-contain"
                style={{ width: "auto", height: "auto" }}
              />
            ) : title === "PLUS" || title.includes("PLUS") ? (
              <Image
                src="/optimized/diamondPlus_sm.webp"
                alt="Icono Plus"
                width={56}
                height={56}
                className="w-14 h-14 object-contain"
                style={{
                  width: "auto",
                  height: "auto",
                  filter:
                    "brightness(0) saturate(100%) invert(52%) sepia(98%) saturate(3180%) hue-rotate(197deg) brightness(98%) contrast(93%)",
                }}
              />
            ) : (
              <CheckCircle className="w-8 h-8" style={{ color: color }} />
            )}
          </div>
        </div>

        {/* Título */}
        <h3 className="text-base md:text-lg lg:text-xl font-bold text-slate-800 text-center mb-1 uppercase tracking-wide">
          {title}
        </h3>

        {/* Precio */}
        <div className="text-center mb-3">
          <span className={`text-2xl font-bold ${textColor}`}>{price}</span>
          <span className="text-slate-600 text-sm ml-2">{period}</span>
        </div>

        {/* Características */}
        <ul className="space-y-1.5 mb-0 flex-grow">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start text-slate-700 text-sm">
              <CheckCircle className={`w-3 h-3 ${textColor} mr-2 mt-0.5 flex-shrink-0`} />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        {/* Botón integrado en la tarjeta - Posicionado para que la mitad quede fuera */}
        <div className="mt-auto -mb-9">
          <div
            className={`w-full py-3 rounded-lg text-white font-semibold text-base transition-colors duration-300 shadow-lg hover:shadow-xl ${buttonColor} text-center`}
          >
            {buttonText}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
