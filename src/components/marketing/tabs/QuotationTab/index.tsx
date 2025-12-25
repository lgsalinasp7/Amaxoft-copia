/**
 * QuotationTab - Componente Principal Refactorizado
 *
 * Este componente orquesta los subcomponentes:
 * - useQuotationTab: Hook con toda la lógica
 * - QuotationSummary: Resumen de membresía, plan y productos
 * - QuotationPricing: Tabla de precios estilo Excel
 * - QuotationActions: Botón de generar y formularios
 */

"use client";

import React, { memo } from "react";
import { MembershipPlan } from "@/types/membership";
import { useQuotationTab } from "./useQuotationTab";
import { QuotationSummary } from "./QuotationSummary";
import { QuotationPricing } from "./QuotationPricing";
import { QuotationActions } from "./QuotationActions";
import { useI18n } from "@/hooks/useI18n";

export interface QuotationTabProps {
  selectedPlan: MembershipPlan | null;
  onClose?: () => void;
}

const QuotationTabComponent: React.FC<QuotationTabProps> = ({ selectedPlan, onClose }) => {
  const { t } = useI18n();

  const {
    selectedMembership,
    selectedContractPlan,
    selectedProducts,
    selectedServices,
    pricing,
    isMissingContractPlan,
    showEmailPhoneForm,
    setShowEmailPhoneForm,
    showQuickRegistrationModal,
    setShowQuickRegistrationModal,
    temporaryQuotationCreated,
    temporaryQuotationFirstName,
    temporaryQuotationLastName,
    temporaryQuotationEmail,
    temporaryQuotationPhone,
    handleGenerateTemporaryQuotation,
    handleContinueAfterEmailPhone,
    handleRegistrationSuccess,
    navigateToContractTab,
  } = useQuotationTab({ selectedPlan, onClose });

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          {/* Título */}
          <div className="text-center">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              {t("tabs.quotation.customQuoteTitle")}
            </h3>
            <p className="text-slate-600 text-base max-w-2xl mx-auto">
              {t("tabs.quotation.customQuoteSubtitle")}
            </p>
          </div>

          {/* Contenido Principal */}
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Resumen */}
            <QuotationSummary
              selectedMembership={selectedMembership}
              selectedContractPlan={selectedContractPlan}
              selectedProducts={selectedProducts}
              selectedServices={selectedServices}
            />

            {/* Tabla de Precios */}
            <QuotationPricing
              selectedMembership={selectedMembership}
              selectedContractPlan={selectedContractPlan}
              selectedProducts={selectedProducts}
              selectedServices={selectedServices}
              pricing={pricing}
            />
          </div>
        </div>
      </div>

      {/* Acciones */}
      <QuotationActions
        isMissingContractPlan={isMissingContractPlan}
        showEmailPhoneForm={showEmailPhoneForm}
        showQuickRegistrationModal={showQuickRegistrationModal}
        temporaryQuotationCreated={temporaryQuotationCreated}
        temporaryQuotationFirstName={temporaryQuotationFirstName}
        temporaryQuotationLastName={temporaryQuotationLastName}
        temporaryQuotationEmail={temporaryQuotationEmail}
        temporaryQuotationPhone={temporaryQuotationPhone}
        onGenerateQuotation={handleGenerateTemporaryQuotation}
        onContinueAfterEmailPhone={handleContinueAfterEmailPhone}
        onCancelEmailPhone={() => setShowEmailPhoneForm(false)}
        onRegistrationSuccess={handleRegistrationSuccess}
        onCloseRegistrationModal={() => setShowQuickRegistrationModal(false)}
        onNavigateToContractTab={navigateToContractTab}
      />
    </div>
  );
};

export const QuotationTab = memo(QuotationTabComponent, (prevProps, nextProps) => {
  return prevProps.selectedPlan?.id === nextProps.selectedPlan?.id;
});

export default QuotationTab;
