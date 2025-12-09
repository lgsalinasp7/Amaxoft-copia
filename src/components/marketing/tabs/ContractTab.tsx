"use client";

import React from "react";
import { motion } from "framer-motion";
import { Calendar, Check, Loader2 } from "lucide-react";
import { useQuotationStore } from "@/stores/quotation-store";
import { useContractPlans } from "@/hooks/useContractPlans";
import { useI18n } from "@/hooks/useI18n";

interface ContractTabProps {
  onContinue: () => void;
  selectedPlanColor?: string;
}

export const ContractTab: React.FC<ContractTabProps> = ({
  onContinue,
  selectedPlanColor = "#166099",
}) => {
  const { t } = useI18n();
  // Usar el store directamente
  const { selectedContractPlan, setSelectedContractPlan, selectedProducts } = useQuotationStore();

  // Cargar planes de contrato desde la API
  const { contractPlans, isLoading, error } = useContractPlans();

  // Si hay productos seleccionados, usar azul uniforme para los bordes
  const borderColor = selectedProducts.length > 0 ? "#166099" : selectedPlanColor;

  // Mostrar loading
  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
        <p className="text-slate-600">{t("tabs.contract.loading")}</p>
      </div>
    );
  }

  // Mostrar error
  if (error && contractPlans.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {t("tabs.contract.retry")}
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              {t("tabs.contract.selectTitle")}
            </h3>
            <p className="text-slate-600 text-base max-w-2xl mx-auto">
              {t("tabs.contract.selectSubtitle")}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
            {contractPlans.map((plan, index) => {
              const isSelected = selectedContractPlan?.name === plan.name;
              return (
                <motion.div
                  key={plan.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                    isSelected ? "shadow-lg" : "border-slate-200 bg-white"
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: borderColor,
                          backgroundColor: `${borderColor}10`,
                        }
                      : ({
                          borderColor: "rgb(226 232 240)",
                          "--hover-border-color": borderColor,
                        } as React.CSSProperties)
                  }
                  onClick={() => setSelectedContractPlan(plan)}
                >
                  <div className="text-center">
                    {/* Indicador de selección */}
                    {isSelected && (
                      <div
                        className="absolute top-4 right-4 w-6 h-6 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: borderColor }}
                      >
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <Calendar className="w-10 h-10 mx-auto mb-3" style={{ color: borderColor }} />
                    <h4 className="text-lg font-bold text-slate-800 mb-2">
                      {t(`tabs.contract.planNames.${plan.duration}`, {
                        defaultValue: plan.name,
                      })}
                    </h4>
                    <div className="mb-3">
                      <span className="text-2xl font-bold text-slate-800">{plan.duration}</span>
                      <span className="text-slate-600 ml-1 text-sm">
                        {t("tabs.contract.months")}
                      </span>
                    </div>
                    {plan.discount > 0 ? (
                      <div className="bg-green-100 text-green-600 px-2 py-1 rounded-full text-xs font-semibold mb-2">
                        {plan.discount}% {t("tabs.contract.discount")}
                      </div>
                    ) : (
                      <div className="bg-slate-100 text-slate-600 px-2 py-1 rounded-full text-xs font-semibold mb-2">
                        {t("tabs.contract.noDiscount")}
                      </div>
                    )}
                    <p className="text-slate-600 text-xs">
                      {t(`tabs.contract.descriptions.${plan.duration}`, {
                        defaultValue: plan.description,
                      })}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="text-center pt-3 border-t border-slate-200 bg-white p-4">
        {!selectedContractPlan && (
          <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-700 font-medium text-sm">
              ⚠️ {t("tabs.contract.selectPlanWarning")}
            </p>
          </div>
        )}
        <button
          onClick={onContinue}
          disabled={!selectedContractPlan}
          className={`px-6 py-2 text-base rounded-lg font-semibold transition-all ${
            selectedContractPlan ? "text-white" : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
          style={
            selectedContractPlan
              ? ({
                  backgroundColor: selectedPlanColor,
                  "--hover-bg": `${selectedPlanColor}dd`,
                } as React.CSSProperties)
              : {}
          }
        >
          {t("tabs.contract.continueToProducts")}
        </button>
      </div>
    </div>
  );
};
