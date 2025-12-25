/**
 * Componente de Tarjeta de Categoría de Servicio
 */

"use client";

import React, { memo } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { ServiceCategory } from "@/types/membership";
import { useI18n } from "@/hooks/useI18n";

interface ServiceCategoryCardProps {
  category: ServiceCategory;
  onClick: () => void;
  selectedCount: number;
  selectedPlanColor?: string;
}

// Función helper para obtener la clave de traducción basada en el nombre o ID de la categoría
const getCategoryTranslationKey = (category: ServiceCategory): string => {
  const nameLower = category.name.toLowerCase();
  const idLower = category.id.toLowerCase();

  if (nameLower.includes("soporte") || idLower.includes("soporte")) return "soporte";
  if (nameLower.includes("profesional") || idLower.includes("profesional")) return "profesionales";
  if (nameLower.includes("capacita") || idLower.includes("capacita")) return "capacitacion";

  if (category.id.length < 20) return category.id;
  return "soporte";
};

// Mapeo de imágenes fallback
const getFallbackImage = (categoryName: string): string => {
  const nameLower = categoryName.toLowerCase();
  if (nameLower.includes("soporte")) return "/optimized/soportes1_md.webp";
  if (nameLower.includes("profesional")) return "/optimized/profesionales1_md.webp";
  if (nameLower.includes("capacita")) return "/optimized/entrenamiento1_md.webp";
  return "/optimized/soportes1_md.webp";
};

function ServiceCategoryCardComponent({
  category,
  onClick,
  selectedCount,
  selectedPlanColor = "#166099",
}: ServiceCategoryCardProps) {
  const { t } = useI18n();
  const isSelected = selectedCount > 0;
  const categoryKey = getCategoryTranslationKey(category);
  const displayImage = category.image || getFallbackImage(category.name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="relative cursor-pointer transition-all duration-300 h-full flex"
      onClick={onClick}
    >
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 p-6 shadow-lg hover:shadow-xl transition-all duration-300 border-[3px] h-full flex flex-col ${
          isSelected ? "shadow-xl" : "border-slate-300"
        }`}
        style={
          isSelected
            ? {
                borderColor: selectedPlanColor,
                backgroundColor: `${selectedPlanColor}10`,
              }
            : ({
                "--hover-border-color": `${selectedPlanColor}B3`,
              } as React.CSSProperties)
        }
        onMouseEnter={(e) => {
          if (!isSelected) {
            e.currentTarget.style.borderColor = `${selectedPlanColor}B3`;
          }
        }}
        onMouseLeave={(e) => {
          if (!isSelected) {
            e.currentTarget.style.borderColor = "rgb(226 232 240)";
          }
        }}
      >
        {/* Badge de conteo */}
        {selectedCount > 0 && (
          <div className="absolute top-3 right-3 z-10">
            <div
              className="w-6 h-6 rounded-full text-white flex items-center justify-center text-xs font-bold shadow-lg"
              style={{ backgroundColor: selectedPlanColor }}
            >
              {selectedCount}
            </div>
          </div>
        )}

        {/* Imagen de la categoría */}
        <div className="flex justify-center mb-4 flex-shrink-0">
          <div className="relative w-32 h-32 rounded-xl overflow-hidden shadow-lg group-hover:scale-110 transition-transform duration-300">
            <Image src={displayImage} alt={category.name} fill className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        </div>

        {/* Contenido */}
        <div className="text-center flex flex-col flex-1">
          <h4 className="text-lg font-bold text-slate-800 mb-3 flex-shrink-0">
            {t(`tabs.services.categories.${categoryKey}.name`, { defaultValue: category.name })}
          </h4>

          <div className="mb-4 flex-shrink-0">
            <p className="text-slate-600 text-sm leading-relaxed">
              {t(`tabs.services.categories.${categoryKey}.description`, {
                defaultValue: category.description,
              })}
            </p>
          </div>

          <div className="flex-1 min-h-[40px]"></div>

          <p className="text-xs text-slate-500 mb-3 flex-shrink-0">
            {category.items.length} {t("tabs.services.servicesAvailable")}
          </p>

          <div className="flex-shrink-0">
            <span
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-semibold"
              style={{
                backgroundColor: `${selectedPlanColor}10`,
                color: selectedPlanColor,
              }}
            >
              {t("tabs.services.viewServices")}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export const ServiceCategoryCard = memo(ServiceCategoryCardComponent);
export default ServiceCategoryCard;

