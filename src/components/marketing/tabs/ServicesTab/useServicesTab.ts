/**
 * Hook para la lógica del componente ServicesTab
 */

import { useState, useEffect, useCallback } from "react";
import { ServiceItem } from "@/types/membership";
import { useQuotationStore } from "@/stores/quotation-store";
import { useServices } from "@/hooks/useServices";
import { useI18n } from "@/hooks/useI18n";
import { toast } from "sonner";

export interface UseServicesTabOptions {
  onContinue: () => void;
  selectedPlanColor?: string;
}

export function useServicesTab({
  onContinue,
  selectedPlanColor = "#166099",
}: UseServicesTabOptions) {
  const { t } = useI18n();
  const {
    selectedServices,
    setSelectedServices,
    selectedMembership,
    selectedContractPlan,
    showCustomServiceBanner,
    preselectedCategoryId,
    setPreselectedCategoryId,
    setActiveTab,
  } = useQuotationStore();

  const [openModal, setOpenModal] = useState<string | null>(null);

  // Cargar servicios desde la API
  const { serviceCategories, isLoading: loadingServices, error: servicesError } = useServices();

  // Auto-abrir el modal cuando hay una categoría preseleccionada
  useEffect(() => {
    if (preselectedCategoryId && !openModal) {
      setOpenModal(preselectedCategoryId);
      setPreselectedCategoryId(null);
    }
  }, [preselectedCategoryId, openModal, setPreselectedCategoryId]);

  const handleCategoryClick = useCallback((categoryId: string) => {
    setOpenModal(categoryId);
  }, []);

  const handleAddServices = useCallback(
    (services: ServiceItem[]) => {
      const category = serviceCategories.find((c) => c.id === openModal);
      if (category) {
        const updatedServices = selectedServices.filter(
          (s) => !category.items.some((item) => item.id === s.id)
        );
        const finalServices = [...updatedServices, ...services];
        setSelectedServices(finalServices);
      }
      setOpenModal(null);
    },
    [openModal, serviceCategories, selectedServices, setSelectedServices]
  );

  const handleCloseModal = useCallback(() => {
    setOpenModal(null);
  }, []);

  const getSelectedCountForCategory = useCallback(
    (categoryId: string): number => {
      const category = serviceCategories.find((c) => c.id === categoryId);
      if (!category) return 0;
      return selectedServices.filter((s) => category.items.some((item) => item.id === s.id)).length;
    },
    [serviceCategories, selectedServices]
  );

  const handleContinue = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      // Flujo con membresía: verificar que haya plan de contrato
      if (selectedMembership) {
        if (!selectedContractPlan?.id) {
          toast.error(t("tabs.quotation.incompleteData"), {
            description: t("tabs.quotation.selectContractPlanError"),
          });
          // Redirigir a la pestaña de contrato
          setActiveTab("contract");
          return;
        }
        // Servicios son opcionales cuando hay membresía
        onContinue();
        return;
      }

      // Flujo sin membresía: requiere servicios
      if (selectedServices.length > 0) {
        onContinue();
      }
    },
    [
      selectedMembership,
      selectedContractPlan?.id,
      selectedServices.length,
      onContinue,
      t,
      setActiveTab,
    ]
  );

  // Con membresía: siempre puede continuar (servicios opcionales), pero debe tener plan de contrato
  // Sin membresía: requiere al menos un servicio
  const canContinue = Boolean(
    (selectedMembership && selectedContractPlan?.id) || selectedServices.length > 0
  );
  const openCategory = openModal ? serviceCategories.find((c) => c.id === openModal) : null;

  return {
    t,
    selectedServices,
    selectedMembership,
    showCustomServiceBanner,
    serviceCategories,
    loadingServices,
    servicesError,
    openModal,
    openCategory,
    canContinue,
    selectedPlanColor,
    handleCategoryClick,
    handleAddServices,
    handleCloseModal,
    getSelectedCountForCategory,
    handleContinue,
  };
}

export default useServicesTab;
