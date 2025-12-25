/**
 * Hook para la lógica del componente QuotationTab
 * Extrae toda la lógica de negocio y estado del componente
 */

import { useState, useEffect, useMemo, useCallback } from "react";
import { MembershipPlan } from "@/types/membership";
import { useQuotationStore } from "@/stores/quotation-store";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useI18n } from "@/hooks/useI18n";

export interface QuotationPricing {
  membershipPrice: number;
  membershipDiscountPercent: number;
  contractDiscountPercent: number;
  subtotalProducts: number;
  subtotalServices: number;
  totalProductsAndServices: number;
  membershipDiscount: number;
  contractDiscount: number;
  totalDiscounts: number;
  totalBaseImpuesto: number;
  ivaAmount: number;
  totalToPay: number;
}

export interface UseQuotationTabOptions {
  selectedPlan: MembershipPlan | null;
  onClose?: () => void;
}

export function useQuotationTab({ selectedPlan }: UseQuotationTabOptions) {
  const { t } = useI18n();
  const router = useRouter();

  const {
    selectedMembership,
    selectedContractPlan,
    selectedProducts,
    selectedServices,
    debouncedSaveCurrentMembershipData,
    setSelectedMembership,
    setActiveTab,
  } = useQuotationStore();

  // Estados locales
  const [showEmailPhoneForm, setShowEmailPhoneForm] = useState(false);
  const [showQuickRegistrationModal, setShowQuickRegistrationModal] = useState(false);
  const [temporaryQuotationCreated, setTemporaryQuotationCreated] = useState(false);
  const [temporaryQuotationFirstName, setTemporaryQuotationFirstName] = useState("");
  const [temporaryQuotationLastName, setTemporaryQuotationLastName] = useState("");
  const [temporaryQuotationEmail, setTemporaryQuotationEmail] = useState("");
  const [temporaryQuotationPhone, setTemporaryQuotationPhone] = useState("");

  // Sincronizar con la membresía seleccionada
  useEffect(() => {
    if (selectedPlan && selectedPlan.id !== selectedMembership?.id) {
      setSelectedMembership(selectedPlan);
    }
  }, [selectedPlan?.id, selectedMembership?.id, setSelectedMembership]);

  // Guardar datos automáticamente cuando cambien
  useEffect(() => {
    if (selectedMembership?.id && (selectedContractPlan || selectedProducts.length > 0)) {
      debouncedSaveCurrentMembershipData();
    }
  }, [
    selectedMembership?.id,
    selectedContractPlan?.id,
    selectedProducts.length,
    debouncedSaveCurrentMembershipData,
  ]);

  // Validar que si hay membresía, también haya plan de contrato
  const isMissingContractPlan = Boolean(selectedMembership && !selectedContractPlan?.id);

  // Calcular precios
  const calculatePricing = useCallback((): QuotationPricing => {
    const hasProducts = Array.isArray(selectedProducts) && selectedProducts.length > 0;
    const hasServices = Array.isArray(selectedServices) && selectedServices.length > 0;

    const membershipPrice = selectedMembership?.price || 0;
    const membershipDiscountPercent = selectedMembership?.discount || 0;
    const contractDiscountPercent = selectedContractPlan?.discount || 0;

    const subtotalProducts = hasProducts
      ? selectedProducts.reduce((sum, product) => sum + (product?.basePrice || 0), 0)
      : 0;

    const subtotalServices = hasServices
      ? selectedServices.reduce((sum, service) => {
          const servicePrice = service?.price || 0;
          const quantity = service?.quantity || 1;
          return sum + servicePrice * quantity;
        }, 0)
      : 0;

    const totalProductsAndServices = subtotalProducts + subtotalServices;
    const membershipDiscount = membershipPrice * (membershipDiscountPercent / 100);
    const contractDiscount = selectedContractPlan
      ? totalProductsAndServices * (contractDiscountPercent / 100)
      : 0;
    const totalDiscounts = membershipDiscount + contractDiscount;

    const membershipWithDiscount = membershipPrice - membershipDiscount;
    const productsAndServicesWithDiscount = totalProductsAndServices - contractDiscount;
    const totalBaseImpuesto = membershipWithDiscount + productsAndServicesWithDiscount;

    const taxRate = 0.19;
    const ivaAmount = totalBaseImpuesto * taxRate;
    const totalToPay = totalBaseImpuesto + ivaAmount;

    return {
      membershipPrice,
      membershipDiscountPercent,
      contractDiscountPercent,
      subtotalProducts,
      subtotalServices,
      totalProductsAndServices,
      membershipDiscount,
      contractDiscount,
      totalDiscounts,
      totalBaseImpuesto,
      ivaAmount,
      totalToPay,
    };
  }, [selectedMembership, selectedContractPlan, selectedProducts, selectedServices]);

  const pricing = useMemo(() => calculatePricing(), [calculatePricing]);

  // Handler para generar cotización temporal
  const handleGenerateTemporaryQuotation = useCallback(() => {
    if (!selectedMembership && selectedServices.length === 0) {
      toast.error(t("tabs.quotation.incompleteData"), {
        description: t("tabs.quotation.selectMembershipOrService"),
      });
      return;
    }

    if (selectedMembership && !selectedContractPlan?.id) {
      toast.error(t("tabs.quotation.incompleteData"), {
        description: t("tabs.quotation.selectContractPlanError"),
      });
      return;
    }

    setShowEmailPhoneForm(true);
  }, [selectedMembership, selectedServices.length, selectedContractPlan?.id, t]);

  // Handler después de email/phone
  const handleContinueAfterEmailPhone = useCallback(
    async (firstName: string, lastName: string, email: string, phone: string) => {
      if (selectedMembership && !selectedContractPlan?.id) {
        toast.error(t("tabs.quotation.incompleteData"), {
          description: t("tabs.quotation.selectContractPlanBeforeContinue"),
          duration: 5000,
        });
        setShowEmailPhoneForm(false);
        return;
      }

      setTemporaryQuotationFirstName(firstName);
      setTemporaryQuotationLastName(lastName);
      setTemporaryQuotationEmail(email);
      setTemporaryQuotationPhone(phone);
      setShowEmailPhoneForm(false);

      let productsArray: { productId: string; quantity: number; unitPrice: number }[] = [];
      if (selectedMembership && selectedProducts.length > 0) {
        productsArray = selectedProducts.map((product) => ({
          productId: product.id,
          quantity: 1,
          unitPrice: product.basePrice || 0,
        }));
      }

      let servicesArray: { serviceId: string; quantity: number; unitPrice: number }[] = [];
      if (selectedServices.length > 0) {
        servicesArray = selectedServices.map((service) => ({
          serviceId: service.id,
          quantity: service.quantity || 1,
          unitPrice: service.price,
        }));
      }

      const quotationData = {
        membershipId: selectedMembership?.id || null,
        contractPlanId: selectedMembership?.id ? selectedContractPlan?.id || undefined : null,
        products: productsArray,
        services: servicesArray,
        clientEmail: email,
        clientPhone: phone,
        clientName: `${firstName} ${lastName}`.trim() || email.split("@")[0],
      };

      try {
        const loadingToast = toast.loading(t("tabs.quotation.generating"), {
          description: t("tabs.quotation.generatingDescription"),
        });

        const quotationResponse = await fetch("/api/quotations/temporary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(quotationData),
        });

        toast.dismiss(loadingToast);
        const quotationResult = await quotationResponse.json();

        if (!quotationResponse.ok || !quotationResult.success) {
          toast.error(t("tabs.quotation.error"), {
            description: quotationResult.error || t("tabs.quotation.error"),
            duration: 5000,
          });
          return;
        }

        setTemporaryQuotationCreated(true);
        toast.success("¡Cotización generada!", {
          description: "Regístrate para ver el estado y recibir actualizaciones",
          duration: 3000,
        });

        setShowQuickRegistrationModal(true);
      } catch {
        toast.error(t("tabs.quotation.error"), {
          description: "Ocurrió un error inesperado",
          duration: 5000,
        });
      }
    },
    [selectedMembership, selectedContractPlan, selectedProducts, selectedServices, t]
  );

  // Handler después de registro exitoso
  const handleRegistrationSuccess = useCallback(() => {
    setShowQuickRegistrationModal(false);
    toast.success("¡Registro exitoso!", {
      description: "Tu cotización ha sido vinculada a tu cuenta",
      duration: 3000,
    });

    setTimeout(() => {
      router.push("/");
      window.location.reload();
    }, 1500);
  }, [router]);

  // Navegar a tab de contrato
  const navigateToContractTab = useCallback(() => {
    setActiveTab("contract");
  }, [setActiveTab]);

  return {
    // Estado
    t,
    selectedMembership,
    selectedContractPlan,
    selectedProducts,
    selectedServices,
    pricing,
    isMissingContractPlan,

    // Estados de UI
    showEmailPhoneForm,
    setShowEmailPhoneForm,
    showQuickRegistrationModal,
    setShowQuickRegistrationModal,
    temporaryQuotationCreated,

    // Datos de cotización temporal
    temporaryQuotationFirstName,
    temporaryQuotationLastName,
    temporaryQuotationEmail,
    temporaryQuotationPhone,

    // Handlers
    handleGenerateTemporaryQuotation,
    handleContinueAfterEmailPhone,
    handleRegistrationSuccess,
    navigateToContractTab,
  };
}

export default useQuotationTab;

