import { useQuotationStore } from "@/stores/quotation-store";
import { MembershipPlan } from "@/types/membership";

export const useTabState = (selectedPlan: MembershipPlan | null) => {
  const { selectedContractPlan, selectedProducts, selectedServices } = useQuotationStore();

  // Función para obtener el tooltip de una pestaña
  const getTabTooltip = (tab: string): string | null => {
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

  return {
    getTabTooltip,
    isTabCompleted,
  };
};
