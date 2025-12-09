"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, CheckCircle, MessageCircle } from "lucide-react";
import { MembershipPlan } from "@/types/membership";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { useI18n } from "@/hooks/useI18n";

interface MembershipTabProps {
  selectedPlan: MembershipPlan;
  onContinue: () => void;
}

export const MembershipTab: React.FC<MembershipTabProps> = ({ selectedPlan, onContinue }) => {
  const { t } = useI18n();

  const formatCOP = (value: number) => {
    try {
      return `$${value.toLocaleString("es-CO")}`;
    } catch {
      return `$${String(value)}`;
    }
  };

  // Normalizar el nombre de la membresía para las traducciones
  const normalizeMembershipName = (name: string): string => {
    const normalized = name.toUpperCase().trim();
    if (normalized.includes("BÁSIC")) return "BÁSICA";
    if (normalized === "PRO") return "PRO";
    if (normalized === "PLUS") return "PLUS";
    return normalized;
  };

  const membershipKey = normalizeMembershipName(selectedPlan.name);

  // Función para contactar por WhatsApp
  const handleContactSales = () => {
    const message = t("membership.tab.whatsappMessage", {
      name: selectedPlan.name,
      price: formatCOP(selectedPlan.price),
      period: selectedPlan.period,
    });
    const whatsappUrl = `https://wa.me/573103661498?text=${encodeURIComponent(message)}`;

    // Abrir WhatsApp en nueva pestaña
    window.open(whatsappUrl, "_blank");
  };
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-8">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Columna Izquierda - Detalles */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-4">
                {t("membership.tab.description")}
              </h3>
              <p className="text-slate-600 leading-relaxed text-lg">
                {t(`membership.tab.descriptions.${membershipKey}`, {
                  defaultValue: selectedPlan.detailedSpecs.description,
                })}
              </p>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-6">
                {t("membership.tab.mainFeatures")}
              </h3>
              <div className="grid gap-2">
                {selectedPlan.detailedSpecs.features.map((feature, index) => {
                  // Intentar obtener traducción del feature
                  const translationKey = `membership.tab.detailedFeatures.${membershipKey}.${index}`;
                  const translatedFeature = t(translationKey, {
                    defaultValue: feature, // Si no hay traducción, usar el texto original
                  });

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="flex items-center space-x-3 p-3 rounded-lg bg-gradient-to-r from-slate-50 to-transparent hover:from-slate-100 transition-colors"
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${selectedPlan.color}20` }}
                      >
                        <Check className="w-4 h-4" style={{ color: selectedPlan.color }} />
                      </div>
                      <span className="text-slate-700 font-medium">{translatedFeature}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {selectedPlan.detailedSpecs.benefits.length > 0 && (
              <div>
                <div className="space-y-3">
                  {selectedPlan.detailedSpecs.benefits.map((benefit, index) => {
                    // Intentar obtener traducción del benefit
                    const translationKey = `membership.tab.benefits.${membershipKey}.${index}`;
                    const translatedBenefit = t(translationKey, {
                      defaultValue: benefit, // Si no hay traducción, usar el texto original
                    });

                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        className="flex items-center space-x-3"
                      >
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: selectedPlan.color }}
                        />
                        <span className="text-slate-600">{translatedBenefit}</span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Columna Derecha - CTA */}
          <div className="space-y-4">
            {/* Tarjeta de Precio */}
            <div className="bg-white rounded-2xl p-4 shadow-2xl border border-slate-200">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  {selectedPlan.name === "PRO" || selectedPlan.name.includes("PRO") ? (
                    <div className="w-8 h-8 flex items-center justify-center">
                      <OptimizedImage
                        src="/optimized/estrella_sm.webp"
                        alt="Icono Pro"
                        width={32}
                        height={32}
                        className="w-8 h-8 object-contain"
                        style={{
                          filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))",
                        }}
                      />
                    </div>
                  ) : selectedPlan.name === "PLUS" || selectedPlan.name.includes("PLUS") ? (
                    <div className="w-8 h-8 flex items-center justify-center">
                      <OptimizedImage
                        src="/optimized/diamondPlus_sm.webp"
                        alt="Icono Plus"
                        width={32}
                        height={32}
                        className="w-8 h-8 object-contain"
                        style={{
                          filter:
                            "brightness(0) saturate(100%) invert(52%) sepia(98%) saturate(3180%) hue-rotate(197deg) brightness(98%) contrast(93%)",
                        }}
                      />
                    </div>
                  ) : (
                    <div style={{ color: selectedPlan.color }}>
                      <CheckCircle className="w-6 h-6" />
                    </div>
                  )}
                  <h4 className="text-2xl font-bold text-slate-800">{selectedPlan.name}</h4>
                </div>
                <div className="mb-3">
                  <span className="text-3xl font-bold" style={{ color: selectedPlan.color }}>
                    {formatCOP(selectedPlan.price)}
                  </span>
                  <span className="text-slate-600 text-base">{selectedPlan.period}</span>
                </div>
                <button
                  className="w-full py-3 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] text-white"
                  style={{ backgroundColor: selectedPlan.color }}
                  onClick={onContinue}
                >
                  {t("membership.tab.continueToPlans")}
                </button>
                <p className="text-slate-500 text-xs mt-2">
                  {t("membership.tab.continueToPlansHint")}
                </p>
              </div>
            </div>

            {/* Tarjeta de Ayuda */}
            <div className="bg-gradient-to-br from-slate-50 to-blue-50/50 rounded-2xl p-4 border border-slate-200/50">
              <h4 className="text-lg font-bold text-slate-800 mb-2">
                {t("membership.tab.needHelpTitle")}
              </h4>
              <p className="text-slate-600 mb-3 text-sm">
                {t("membership.tab.needHelpDescription")}
              </p>
              <div className="flex justify-start">
                <button
                  onClick={handleContactSales}
                  className="py-2 px-4 rounded-lg font-semibold transition-all bg-green-600 text-white hover:bg-green-700 text-sm flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  {t("membership.tab.contactSupport")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
