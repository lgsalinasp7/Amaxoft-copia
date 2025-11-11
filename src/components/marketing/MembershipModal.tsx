"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Calendar, Package, FileText, Check, Wrench } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MembershipPlan, Product } from "@/types/membership";
import { MembershipTab } from "./tabs/MembershipTab";
import { ContractTab } from "./tabs/ContractTab";
import { ProductsTab } from "./tabs/ProductsTab";
import { ServicesTab } from "./tabs/ServicesTab";
import { QuotationTab } from "./tabs/QuotationTab";
import { useQuotationStore } from "@/stores/quotation-store";
import { useI18n } from "@/hooks/useI18n";

interface MembershipModalProps {
  selectedPlan: MembershipPlan | null;
  onClose: () => void;
}

export const MembershipModal: React.FC<MembershipModalProps> = ({ selectedPlan, onClose }) => {
  const { t } = useI18n();
  // Usar el store para obtener los datos y el activeTab
  const {
    selectedContractPlan,
    selectedProducts,
    selectedServices,
    resetQuotation,
    selectedMembership,
    activeTab,
    setActiveTab,
  } = useQuotationStore();

  const handleContinueToContract = () => {
    setActiveTab("contract");
  };

  const handleContinueToProducts = () => {
    if (selectedContractPlan) {
      setActiveTab("products");
    }
  };

  const handleContinueToServices = () => {
    if (selectedProducts.length > 0) {
      setActiveTab("services");
    }
  };

  const handleContinueToQuotation = () => {
    // Validar antes de cambiar a la pestaña de cotización
    if (!selectedPlan) {
      // Flujo sin membresía: requiere servicios seleccionados
      if (selectedServices.length > 0) {
        // Usar handleTabChange para asegurar que pase por la validación
        handleTabChange("quotation");
      } else {
        // Mostrar mensaje si no hay servicios
      }
    } else {
      // Flujo con membresía: requiere plan de contrato, servicios son opcionales
      if (selectedContractPlan) {
        // Usar handleTabChange para asegurar que pase por la validación
        // Los servicios son opcionales en este flujo
        handleTabChange("quotation");
      } else {
      }
    }
  };

  // Función para cerrar el modal y limpiar datos
  const handleCloseModal = () => {
    // Limpiar todos los datos del store
    resetQuotation();
    // Cerrar el modal
    onClose();
  };

  // Validar si se puede acceder a una pestaña
  const canAccessTab = (tab: string) => {
    // Si no hay membresía, solo permitir acceso a servicios y cotización
    if (!selectedPlan) {
      switch (tab) {
        case "services":
          return true; // Siempre accesible sin membresía
        case "quotation":
          return selectedServices.length > 0; // Requiere servicios seleccionados
        default:
          return false; // Ocultar otras pestañas
      }
    }

    // Flujo con membresía (comportamiento original)
    switch (tab) {
      case "membership":
        return true; // Siempre accesible
      case "contract":
        return selectedPlan !== null;
      case "products":
        return selectedPlan !== null && selectedContractPlan !== null;
      case "services":
        return selectedPlan !== null && selectedContractPlan !== null;
      case "quotation":
        // Con membresía: requiere plan de contrato, servicios son opcionales
        return selectedPlan !== null && selectedContractPlan !== null;
      default:
        return false;
    }
  };

  // Manejar cambio de pestaña con validación
  const handleTabChange = (tab: string) => {
    if (canAccessTab(tab)) {
      setActiveTab(tab as "membership" | "contract" | "products" | "services" | "quotation");
    }
  };

  // Función helper para calcular el progreso
  const calculateProgress = () => {
    if (!selectedPlan) {
      // Flujo sin membresía: solo servicios y cotización (2 pasos)
      const steps = [
        { completed: selectedServices.length > 0, step: "services" },
        { completed: activeTab === "quotation" && selectedServices.length > 0, step: "quotation" },
      ];
      const completedSteps = steps.filter((s) => s.completed).length;
      const currentStep = activeTab === "services" ? 1 : activeTab === "quotation" ? 2 : 1;
      return {
        currentStep,
        totalSteps: 2,
        completedSteps,
        percentage: (completedSteps / 2) * 100,
      };
    }

    // Flujo con membresía: 5 pasos
    // Servicios solo cuenta como completado si:
    // 1. El usuario ha visitado la pestaña de servicios, O
    // 2. Ha seleccionado servicios (aunque sean opcionales)
    const servicesCompleted =
      activeTab === "services" || activeTab === "quotation" || selectedServices.length > 0;

    // Cotización solo cuenta como completado cuando:
    // 1. El usuario está en la pestaña de cotización Y tiene todo lo necesario
    const quotationCompleted =
      activeTab === "quotation" && selectedContractPlan !== null && selectedProducts.length > 0;

    const steps = [
      { completed: !!selectedPlan, step: "membership" },
      { completed: selectedContractPlan !== null, step: "contract" },
      { completed: selectedProducts.length > 0, step: "products" },
      { completed: servicesCompleted, step: "services" },
      { completed: quotationCompleted, step: "quotation" },
    ];
    const completedSteps = steps.filter((s) => s.completed).length;

    const stepMap: { [key: string]: number } = {
      membership: 1,
      contract: 2,
      products: 3,
      services: 4,
      quotation: 5,
    };

    return {
      currentStep: stepMap[activeTab] || 1,
      totalSteps: 5,
      completedSteps,
      percentage: (completedSteps / 5) * 100,
    };
  };

  const progress = calculateProgress();

  // Función para obtener el tooltip de una pestaña
  const getTabTooltip = (tab: string): string | null => {
    if (!canAccessTab(tab)) return null;

    switch (tab) {
      case "membership":
        if (selectedPlan) {
          return `Membresía seleccionada: ${selectedPlan.name}`;
        }
        return null;
      case "contract":
        if (selectedContractPlan) {
          return `Plan de contrato: ${selectedContractPlan.duration} meses`;
        }
        return null;
      case "products":
        if (selectedProducts.length > 0) {
          return `Productos seleccionados: ${selectedProducts.length}`;
        }
        return null;
      case "services":
        if (selectedServices.length > 0) {
          return `Servicios seleccionados: ${selectedServices.length}`;
        }
        return null;
      case "quotation":
        if (
          (selectedPlan && selectedContractPlan) ||
          (!selectedPlan && selectedServices.length > 0)
        ) {
          return "Cotización lista para generar";
        }
        return null;
      default:
        return null;
    }
  };

  // Función para verificar si una pestaña está completada
  const isTabCompleted = (tab: string): boolean => {
    switch (tab) {
      case "membership":
        return !!selectedPlan;
      case "contract":
        return selectedContractPlan !== null;
      case "products":
        return selectedProducts.length > 0;
      case "services":
        return selectedServices.length > 0;
      case "quotation":
        return (
          (selectedPlan !== null && selectedContractPlan !== null) ||
          (selectedPlan === null && selectedServices.length > 0)
        );
      default:
        return false;
    }
  };

  // Solo renderizar el modal si realmente está abierto
  // Obtener isOpen del store para verificar el estado real
  const { isOpen: storeIsOpen } = useQuotationStore();

  // Si no está abierto en el store, no renderizar
  if (!storeIsOpen) {
    return null;
  }

  // Permitir que el modal se abra sin membresía (para flujo de servicios)
  // if (!selectedPlan) return null; // Removido para permitir flujo sin membresía

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-white rounded-3xl w-full max-w-7xl max-h-[95vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
        >
          {/* Header del Modal */}
          <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 p-6 flex justify-between items-center rounded-t-3xl flex-shrink-0">
            <div>
              <h2 className="text-3xl font-bold text-slate-800">
                {selectedPlan ? t("modal.membership.title") : t("modal.membership.titleServices")}
              </h2>
              <p className="text-slate-600 mt-1">
                {selectedPlan
                  ? t("modal.membership.subtitle")
                  : t("modal.membership.subtitleServices")}
              </p>
            </div>
            <button
              onClick={handleCloseModal}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors duration-200 flex items-center space-x-2"
            >
              <span>Cerrar</span>
            </button>
          </div>

          {/* Pestañas de Navegación */}
          <div className="px-6 py-4 border-b border-slate-200 flex-shrink-0">
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
              <TabsList
                className={`grid w-full ${selectedPlan ? "grid-cols-5" : "grid-cols-2"} bg-slate-100`}
              >
                {selectedPlan && (
                  <div
                    className="relative group"
                    title={isTabCompleted("membership") ? getTabTooltip("membership") || "" : ""}
                  >
                    <TabsTrigger
                      value="membership"
                      className={`flex items-center space-x-2 ${
                        !canAccessTab("membership") ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                      disabled={!canAccessTab("membership")}
                    >
                      <span className="text-xs text-slate-500 font-semibold">1.</span>
                      {selectedPlan.name === "PRO" || selectedPlan.name.includes("PRO") ? (
                        <OptimizedImage
                          src="/optimized/estrella_sm.webp"
                          alt="Icono Pro"
                          width={16}
                          height={16}
                          className="w-4 h-4 object-contain"
                          style={{ filter: "brightness(0)" }}
                        />
                      ) : selectedPlan.name === "PLUS" || selectedPlan.name.includes("PLUS") ? (
                        <OptimizedImage
                          src="/optimized/diamondPlus_sm.webp"
                          alt="Icono Plus"
                          width={16}
                          height={16}
                          className="w-4 h-4 object-contain"
                          style={{ filter: "brightness(0)" }}
                        />
                      ) : (
                        <CheckCircle className="w-4 h-4" />
                      )}
                      <span>Membresía</span>
                      {selectedPlan && (
                        <div className="flex items-center space-x-1">
                          <span className="text-xs text-green-600 font-semibold">
                            {selectedPlan.discount}%
                          </span>
                          <Check className="w-4 h-4 text-green-600" />
                        </div>
                      )}
                    </TabsTrigger>
                    {isTabCompleted("membership") && getTabTooltip("membership") && (
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                        {getTabTooltip("membership")}
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
                      </div>
                    )}
                  </div>
                )}
                {selectedPlan && (
                  <div
                    className="relative group"
                    title={isTabCompleted("contract") ? getTabTooltip("contract") || "" : ""}
                  >
                    <TabsTrigger
                      value="contract"
                      className={`flex items-center space-x-2 ${
                        !canAccessTab("contract") ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                      disabled={!canAccessTab("contract")}
                    >
                      <span className="text-xs text-slate-500 font-semibold">2.</span>
                      <Calendar className="w-4 h-4" />
                      <span>Planes</span>
                      {selectedContractPlan && (
                        <div className="flex items-center space-x-1">
                          <span className="text-xs text-green-600 font-semibold">
                            {selectedContractPlan.discount}%
                          </span>
                          <span className="text-xs text-green-600">
                            {selectedContractPlan.duration}m
                          </span>
                          <Check className="w-4 h-4 text-green-600" />
                        </div>
                      )}
                    </TabsTrigger>
                    {isTabCompleted("contract") && getTabTooltip("contract") && (
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                        {getTabTooltip("contract")}
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
                      </div>
                    )}
                  </div>
                )}
                {selectedPlan && (
                  <div
                    className="relative group"
                    title={isTabCompleted("products") ? getTabTooltip("products") || "" : ""}
                  >
                    <TabsTrigger
                      value="products"
                      className={`flex items-center space-x-2 ${
                        !canAccessTab("products") ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                      disabled={!canAccessTab("products")}
                    >
                      <span className="text-xs text-slate-500 font-semibold">3.</span>
                      <Package className="w-4 h-4" />
                      <span>Productos</span>
                      {selectedProducts.length > 0 && <Check className="w-4 h-4 text-green-600" />}
                    </TabsTrigger>
                    {isTabCompleted("products") && getTabTooltip("products") && (
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                        {getTabTooltip("products")}
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
                      </div>
                    )}
                  </div>
                )}
                <div
                  className="relative group"
                  title={isTabCompleted("services") ? getTabTooltip("services") || "" : ""}
                >
                  <TabsTrigger
                    value="services"
                    className={`flex items-center space-x-2 ${
                      !canAccessTab("services") ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                    disabled={!canAccessTab("services")}
                  >
                    <span className="text-xs text-slate-500 font-semibold">
                      {selectedPlan ? "4." : "1."}
                    </span>
                    <Wrench className="w-4 h-4" />
                    <span>Servicios</span>
                    {selectedServices.length > 0 && <Check className="w-4 h-4 text-green-600" />}
                  </TabsTrigger>
                  {isTabCompleted("services") && getTabTooltip("services") && (
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                      {getTabTooltip("services")}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
                    </div>
                  )}
                </div>
                <div
                  className="relative group"
                  title={isTabCompleted("quotation") ? getTabTooltip("quotation") || "" : ""}
                >
                  <TabsTrigger
                    value="quotation"
                    className={`flex items-center space-x-2 ${
                      !canAccessTab("quotation") ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                    disabled={!canAccessTab("quotation")}
                  >
                    <span className="text-xs text-slate-500 font-semibold">
                      {selectedPlan ? "5." : "2."}
                    </span>
                    <FileText className="w-4 h-4" />
                    <span>Cotización</span>
                    {(selectedPlan && selectedContractPlan) ||
                    (!selectedPlan && selectedServices.length > 0) ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : null}
                  </TabsTrigger>
                  {isTabCompleted("quotation") && getTabTooltip("quotation") && (
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                      {getTabTooltip("quotation")}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
                    </div>
                  )}
                </div>
              </TabsList>
            </Tabs>
            {/* Indicador de Progreso */}
            <div className="mt-4 space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span className="font-semibold">
                  Paso {progress.currentStep} de {progress.totalSteps}
                </span>
                <span>{Math.round(progress.percentage)}% completado</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.percentage}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{
                    background: selectedPlan
                      ? `linear-gradient(90deg, ${selectedPlan.color}, ${selectedPlan.color}dd)`
                      : "linear-gradient(90deg, #166099, #3698d0)",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Contenido del Modal con Scroll */}
          <div className="flex-1 overflow-y-auto">
            <Tabs value={activeTab} className="h-full">
              {selectedPlan && (
                <>
                  <TabsContent value="membership" className="h-full m-0">
                    <MembershipTab
                      selectedPlan={selectedPlan}
                      onContinue={handleContinueToContract}
                    />
                  </TabsContent>

                  <TabsContent value="contract" className="h-full m-0">
                    <ContractTab
                      onContinue={handleContinueToProducts}
                      selectedPlanColor={selectedPlan.color}
                    />
                  </TabsContent>

                  <TabsContent value="products" className="h-full m-0">
                    <ProductsTab
                      onContinue={handleContinueToServices}
                      selectedPlanColor={selectedPlan.color}
                    />
                  </TabsContent>
                </>
              )}

              <TabsContent value="services" className="h-full m-0">
                <ServicesTab
                  onContinue={handleContinueToQuotation}
                  selectedPlanColor={selectedPlan?.color || "#166099"}
                />
              </TabsContent>

              <TabsContent value="quotation" className="h-full m-0">
                <QuotationTab selectedPlan={selectedPlan} onClose={handleCloseModal} />
              </TabsContent>
            </Tabs>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
