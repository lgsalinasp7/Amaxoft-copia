/**
 * ServicesTab - Componente Principal Refactorizado
 *
 * Orquesta los subcomponentes:
 * - useServicesTab: Hook con lógica
 * - ServiceCategoryCard: Tarjetas de categorías
 * - ServiceModal: Modal de selección
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, Briefcase, Info, Sparkles } from "lucide-react";
import { useServicesTab } from "./useServicesTab";
import { ServiceCategoryCard } from "./ServiceCategoryCard";
import { ServiceModal } from "./ServiceModal";

export interface ServicesTabProps {
  onContinue: () => void;
  selectedPlanColor?: string;
}

export const ServicesTab: React.FC<ServicesTabProps> = ({
  onContinue,
  selectedPlanColor = "#166099",
}) => {
  const {
    t,
    selectedServices,
    selectedMembership,
    showCustomServiceBanner,
    serviceCategories,
    loadingServices,
    servicesError,
    openCategory,
    canContinue,
    handleCategoryClick,
    handleAddServices,
    handleCloseModal,
    getSelectedCountForCategory,
    handleContinue,
  } = useServicesTab({ onContinue, selectedPlanColor });

  return (
    <>
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
            {/* Título */}
            <div className="text-center">
              <h3 className="text-xl font-bold text-slate-800 mb-1">
                {t("tabs.services.selectTitle")}
              </h3>
              <p className="text-slate-600 text-sm max-w-2xl mx-auto">
                {t("tabs.services.selectSubtitle")}
              </p>
            </div>

            {/* Banner informativo para servicios personalizados */}
            {showCustomServiceBanner && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="max-w-6xl mx-auto mb-6"
              >
                <div className="bg-gradient-to-r from-blue-50 via-purple-50 to-blue-50 border-2 border-blue-200 rounded-xl p-5 shadow-lg">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1">
                      <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                        <Info className="w-5 h-5 text-blue-600" />
                        {t("tabs.services.customSolution.title")}
                      </h4>
                      <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                        {t("tabs.services.customSolution.description")}
                      </p>
                      <p className="text-sm text-slate-600 mb-3">
                        {t("tabs.services.customSolution.moreInfo")}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-blue-700 font-semibold">
                        <Briefcase className="w-4 h-4" />
                        <span>{t("tabs.services.customSolution.clickCard")}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Loading state */}
            {loadingServices && (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-slate-600">{t("tabs.services.loading")}</span>
              </div>
            )}

            {/* Error state */}
            {servicesError && (
              <div className="text-center py-12 text-red-600">
                <p>
                  {t("tabs.services.loadError")} {servicesError}
                </p>
              </div>
            )}

            {/* Grid de categorías de servicios */}
            {!loadingServices && !servicesError && (
              <div className="grid md:grid-cols-3 gap-8 sm:gap-10 md:gap-6 max-w-6xl mx-auto items-stretch">
                {serviceCategories.map((category) => (
                  <ServiceCategoryCard
                    key={category.id}
                    category={category}
                    onClick={() => handleCategoryClick(category.id)}
                    selectedCount={getSelectedCountForCategory(category.id)}
                    selectedPlanColor={selectedPlanColor}
                  />
                ))}
              </div>
            )}

            {/* Info sobre servicios seleccionados */}
            {selectedServices.length > 0 && (
              <div className="mt-6 max-w-6xl mx-auto">
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Check className="w-5 h-5 text-green-600" />
                    <h4 className="font-bold text-green-800">
                      {selectedServices.length}{" "}
                      {selectedServices.length === 1
                        ? t("tabs.services.servicesSelected")
                        : t("tabs.services.servicesSelectedPlural")}
                    </h4>
                  </div>
                  <p className="text-sm text-green-700">{t("tabs.services.clickToModify")}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer con botón continuar */}
        <div className="text-center pt-2 border-t border-slate-200 bg-white p-3">
          <button
            onClick={handleContinue}
            disabled={!canContinue}
            className={`px-6 py-3 text-sm rounded-lg font-semibold text-white transition-all shadow-lg ${
              !canContinue ? "opacity-50 cursor-not-allowed" : "hover:shadow-xl"
            }`}
            style={{ backgroundColor: !canContinue ? "#9ca3af" : selectedPlanColor }}
          >
            {t("tabs.services.continueToQuotation")}
            {!selectedMembership &&
              selectedServices.length === 0 &&
              ` ${t("tabs.services.selectAtLeastOneMessage")}`}
            {selectedMembership &&
              selectedServices.length === 0 &&
              ` ${t("tabs.services.optionalMessage")}`}
          </button>
        </div>
      </div>

      {/* Modal de servicios */}
      {openCategory && (
        <ServiceModal
          category={openCategory}
          isOpen={true}
          onClose={handleCloseModal}
          onAddServices={handleAddServices}
          selectedServices={selectedServices}
          selectedPlanColor={selectedPlanColor}
        />
      )}
    </>
  );
};

export default ServicesTab;
