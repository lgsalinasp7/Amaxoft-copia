import { useQuotationStore } from "@/stores/quotation-store";
import { MembershipPlan } from "@/types/membership";

export const useTabNavigation = (selectedPlan: MembershipPlan | null) => {
  const { selectedContractPlan, selectedProducts, selectedServices, activeTab, setActiveTab } =
    useQuotationStore();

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
        return selectedPlan !== null && selectedContractPlan?.id !== undefined;
      case "services":
        return selectedPlan !== null && selectedContractPlan?.id !== undefined;
      case "quotation":
        // Con membresía: requiere plan de contrato con id válido, servicios son opcionales
        return selectedPlan !== null && selectedContractPlan?.id !== undefined;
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

  // Handlers de navegación
  const handleContinueToContract = () => {
    setActiveTab("contract");
  };

  const handleContinueToProducts = () => {
    if (selectedContractPlan?.id) {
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
      }
    } else {
      // Flujo con membresía: requiere plan de contrato con id válido, servicios son opcionales
      if (selectedContractPlan?.id) {
        // Usar handleTabChange para asegurar que pase por la validación
        // Los servicios son opcionales en este flujo
        handleTabChange("quotation");
      }
    }
  };

  return {
    canAccessTab,
    handleTabChange,
    handleContinueToContract,
    handleContinueToProducts,
    handleContinueToServices,
    handleContinueToQuotation,
  };
};
