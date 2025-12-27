"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { MembershipPlan } from "@/types/membership";
import { MembershipTab } from "./tabs/MembershipTab";
import { ContractTab } from "./tabs/ContractTab";
import { ProductsTab } from "./tabs/ProductsTab";
import { ServicesTab } from "./tabs/ServicesTab";
import { QuotationTab } from "./tabs/QuotationTab";
import { useQuotationStore } from "@/stores/quotation-store";
import { MembershipModalHeader } from "./MembershipModal/components/MembershipModalHeader";
import { TabsNavigation } from "./MembershipModal/components/TabsNavigation";
import { useTabNavigation } from "./MembershipModal/hooks/useTabNavigation";

interface MembershipModalProps {
  selectedPlan: MembershipPlan | null;
  onClose: () => void;
}

export const MembershipModal: React.FC<MembershipModalProps> = ({ selectedPlan, onClose }) => {
  const { resetQuotation, activeTab } = useQuotationStore();

  const {
    handleTabChange,
    handleContinueToContract,
    handleContinueToProducts,
    handleContinueToServices,
    handleContinueToQuotation,
  } = useTabNavigation(selectedPlan);

  // Función para cerrar el modal y limpiar datos
  const handleCloseModal = () => {
    // Limpiar todos los datos del store
    resetQuotation();
    // Cerrar el modal
    onClose();
  };

  // Solo renderizar el modal si realmente está abierto
  // Obtener isOpen del store para verificar el estado real
  const { isOpen: storeIsOpen } = useQuotationStore();

  // Si no está abierto en el store, no renderizar
  if (!storeIsOpen) {
    return null;
  }

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="membership-modal-title"
        data-testid="membership-modal"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-white rounded-3xl w-full max-w-7xl max-h-[95vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
          role="document"
        >
          {/* Header del Modal */}
          <MembershipModalHeader selectedPlan={selectedPlan} onClose={handleCloseModal} />

          {/* Pestañas de Navegación */}
          <TabsNavigation
            selectedPlan={selectedPlan}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />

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
