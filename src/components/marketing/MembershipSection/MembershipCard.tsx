"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { CheckCircle } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";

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
  membershipName?: string; // Nombre de la membresía para traducciones
}

export const MembershipCard: React.FC<MembershipCardProps> = ({
  iconImage,
  title,
  price,
  period,
  features,
  buttonText,
  buttonColor,
  textColor,
  delay,
  borderColor,
  popular = false,
  color,
  onClick,
  membershipName,
}) => {
  const { t } = useI18n();

  // Normalizar el nombre de la membresía para las traducciones
  // Manejar variaciones como "BÁSICA" vs "BÁSICO"
  const normalizeMembershipName = (name: string): string => {
    const normalized = name.toUpperCase().trim();
    // Mapear variaciones comunes
    if (normalized.includes("BÁSIC")) return "BÁSICA";
    if (normalized === "PRO") return "PRO";
    if (normalized === "PLUS") return "PLUS";
    return normalized;
  };

  const membershipKey = normalizeMembershipName(membershipName || title);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -100px 0px" }}
      transition={{ duration: 0.5, delay }}
      whileHover={{
        scale: 1.01,
        y: -3,
      }}
      className="relative group"
      aria-label={`Tarjeta de membresía ${title}`}
    >
      {/* Borde especial */}
      {borderColor && (
        <div
          className={`absolute inset-0 border-2 ${borderColor} rounded-2xl z-5`}
          aria-hidden="true"
        ></div>
      )}

      {/* Badge "Más Popular" */}
      {popular && (
        <div className="absolute -top-14 sm:-top-16 md:-top-14 lg:-top-12 left-1/2 transform -translate-x-1/2 z-30">
          <span className="bg-amaxoft-red text-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-lg">
            {t("membership.mostPopular")}
          </span>
        </div>
      )}

      {/* Tarjeta principal - Clickable con accesibilidad mejorada */}
      <div
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick?.();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Cotizar membresía ${title} - ${price} ${period}`}
        data-testid={`membership-card-${title.toLowerCase().replace(/\s+/g, "-")}`}
        data-membership-name={title}
        className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 pt-[120px] sm:pt-[130px] md:pt-[140px] lg:pt-[130px] pb-8 sm:pb-6 px-4 sm:px-6 md:px-8 lg:px-12 flex flex-col min-h-[460px] sm:min-h-[480px] md:min-h-[500px] lg:min-h-[490px] relative z-10 border-[3px] border-slate-300 group-hover:border-amaxoft-blue/70 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amaxoft-blue focus:ring-offset-2 mx-auto max-w-full"
      >
        {/* Icono */}
        <div
          className="absolute top-[-45px] sm:top-[-50px] md:top-[-55px] lg:top-[-50px] left-1/2 transform -translate-x-1/2 z-20"
          aria-hidden="true"
        >
          <div
            className="border-2 shadow-lg group-hover:shadow-xl transition-shadow duration-300 relative rounded overflow-hidden"
            style={{ borderColor: color }}
          >
            <div className="relative h-32 w-64 sm:h-36 sm:w-72 md:h-40 md:w-80 lg:h-36 lg:w-72 overflow-hidden">
              <Image
                src={iconImage}
                alt={`Imagen decorativa de membresía ${title}`}
                fill
                sizes="(max-width: 640px) 256px, (max-width: 768px) 288px, (max-width: 1024px) 320px, 288px"
                priority
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                style={{ objectFit: "cover", objectPosition: "center" }}
              />
            </div>
          </div>
        </div>

        {/* Logo específico de la membresía */}
        <div
          className="flex items-center justify-center mb-1 -mt-2 sm:-mt-3 md:-mt-4"
          aria-hidden="true"
        >
          <div className="rounded-2xl flex items-center justify-center shadow-lg w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-white/90">
            {title === "PRO" || title.includes("PRO") ? (
              <Image
                src="/optimized/estrella_sm.webp"
                alt="Icono Pro"
                width={56}
                height={56}
                className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 object-contain"
                style={{ width: "auto", height: "auto" }}
              />
            ) : title === "PLUS" || title.includes("PLUS") ? (
              <Image
                src="/optimized/diamondPlus_sm.webp"
                alt="Icono Plus"
                width={56}
                height={56}
                className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 object-contain"
                style={{
                  width: "auto",
                  height: "auto",
                  filter:
                    "brightness(0) saturate(100%) invert(52%) sepia(98%) saturate(3180%) hue-rotate(197deg) brightness(98%) contrast(93%)",
                }}
              />
            ) : (
              <CheckCircle
                className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8"
                style={{ color: color }}
              />
            )}
          </div>
        </div>

        {/* Título */}
        <h3
          className="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-slate-800 text-center mb-1 uppercase tracking-wide break-words"
          id={`membership-title-${title.toLowerCase().replace(/\s+/g, "-")}`}
        >
          {title}
        </h3>

        {/* Precio */}
        <div className="text-center mb-3 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2">
          <span
            className={`text-xl sm:text-2xl font-bold ${textColor} break-words`}
            aria-label={`Precio: ${price} ${period}`}
          >
            {price}
          </span>
          <span className="text-slate-600 text-xs sm:text-sm">{period}</span>
        </div>

        {/* Características */}
        <ul
          className="space-y-1.5 mb-0 flex-grow overflow-hidden"
          aria-label={`Características de membresía ${title}`}
        >
          {features.map((feature, index) => {
            // Intentar obtener traducción del feature basándose en el nombre de la membresía
            const translationKey = `membership.card.features.${membershipKey}.${index}`;
            const translatedFeature = t(translationKey, {
              defaultValue: feature, // Si no hay traducción, usar el texto original
            });

            return (
              <li key={index} className="flex items-start text-slate-700 text-xs sm:text-sm">
                <CheckCircle
                  className={`w-3 h-3 sm:w-4 sm:h-4 ${textColor} mr-2 mt-0.5 flex-shrink-0`}
                  aria-hidden="true"
                />
                <span className="break-words hyphens-auto">{translatedFeature}</span>
              </li>
            );
          })}
        </ul>

        {/* Botón integrado en la tarjeta - Posicionado para que la mitad quede fuera */}
        <div className="mt-auto -mb-6 sm:-mb-8 md:-mb-9">
          <div
            className={`w-full py-2 sm:py-2.5 md:py-3 rounded-lg text-white font-semibold text-xs sm:text-sm md:text-base transition-colors duration-300 shadow-lg hover:shadow-xl ${buttonColor} text-center break-words px-2`}
            aria-hidden="true"
          >
            {buttonText}
          </div>
        </div>
      </div>
    </motion.article>
  );
};
