import { useQuotationStore } from "@/stores/quotation-store";
import { MembershipPlan } from "@/types/membership";

export const useTabProgress = (selectedPlan: MembershipPlan | null) => {
  const { selectedContractPlan, selectedProducts, selectedServices, activeTab } =
    useQuotationStore();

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

  return calculateProgress();
};
