/**
 * Componente de Acciones de Cotización
 * Contiene el botón de generar cotización y mensajes de estado
 */

"use client";

import React, { memo } from "react";
import { CheckCircle, Calendar } from "lucide-react";
import { EmailPhoneForm } from "@/components/marketing/EmailPhoneForm";
import { QuickRegistrationModal } from "@/components/auth/QuickRegistrationModal";
import { useI18n } from "@/hooks/useI18n";

interface QuotationActionsProps {
  isMissingContractPlan: boolean;
  showEmailPhoneForm: boolean;
  showQuickRegistrationModal: boolean;
  temporaryQuotationCreated: boolean;
  temporaryQuotationFirstName: string;
  temporaryQuotationLastName: string;
  temporaryQuotationEmail: string;
  temporaryQuotationPhone: string;
  onGenerateQuotation: () => void;
  onContinueAfterEmailPhone: (
    firstName: string,
    lastName: string,
    email: string,
    phone: string
  ) => void;
  onCancelEmailPhone: () => void;
  onRegistrationSuccess: () => void;
  onCloseRegistrationModal: () => void;
  onNavigateToContractTab: () => void;
}

// Subcomponente: Advertencia de Plan de Contrato Faltante
const ContractPlanWarning = memo(function ContractPlanWarning({
  onNavigate,
  t,
}: {
  onNavigate: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-6 shadow-lg">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg
              className="h-6 w-6 text-amber-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div className="ml-3 flex-1">
            <h4 className="text-lg font-semibold text-amber-800 mb-2">
              {t("tabs.quotation.selectContractPlan")}
            </h4>
            <p className="text-amber-700 mb-4">{t("tabs.quotation.selectContractPlanWarning")}</p>
            <button
              onClick={onNavigate}
              className="inline-flex items-center px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg transition-colors"
            >
              <Calendar className="w-5 h-5 mr-2" />
              {t("tabs.quotation.selectContractPlan")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

// Subcomponente: Botón de Generar Cotización
const GenerateQuotationButton = memo(function GenerateQuotationButton({
  disabled,
  onClick,
  t,
}: {
  disabled: boolean;
  onClick: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="flex justify-center">
      <button
        onClick={onClick}
        disabled={disabled}
        className={`px-8 py-3 text-lg rounded-lg font-semibold shadow-lg transition-all duration-300 flex items-center space-x-2 ${
          disabled
            ? "bg-gray-400 text-gray-600 cursor-not-allowed"
            : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:shadow-xl"
        }`}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <span>{t("tabs.quotation.generateQuotation")}</span>
      </button>
    </div>
  );
});

// Subcomponente: Mensaje de Cotización Generada
const QuotationGeneratedMessage = memo(function QuotationGeneratedMessage({
  t,
}: {
  t: (key: string) => string;
}) {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
      <div className="flex items-center mb-2">
        <CheckCircle className="w-5 h-5 text-blue-600 mr-2" />
        <span className="font-medium text-blue-800">{t("tabs.quotation.quotationGenerated")}</span>
      </div>
      <p className="text-blue-700 text-sm">{t("tabs.quotation.quotationGeneratedMessage")}</p>
    </div>
  );
});

function QuotationActionsComponent({
  isMissingContractPlan,
  showEmailPhoneForm,
  showQuickRegistrationModal,
  temporaryQuotationCreated,
  temporaryQuotationFirstName,
  temporaryQuotationLastName,
  temporaryQuotationEmail,
  temporaryQuotationPhone,
  onGenerateQuotation,
  onContinueAfterEmailPhone,
  onCancelEmailPhone,
  onRegistrationSuccess,
  onCloseRegistrationModal,
  onNavigateToContractTab,
}: QuotationActionsProps) {
  const { t } = useI18n();

  return (
    <>
      {/* Advertencia de Plan de Contrato */}
      {isMissingContractPlan && <ContractPlanWarning onNavigate={onNavigateToContractTab} t={t} />}

      {/* Área de Acciones */}
      <div className="text-center pt-3 border-t border-slate-200 bg-white p-4">
        {!showEmailPhoneForm && !showQuickRegistrationModal && !temporaryQuotationCreated ? (
          <GenerateQuotationButton
            disabled={isMissingContractPlan}
            onClick={onGenerateQuotation}
            t={t}
          />
        ) : showEmailPhoneForm ? (
          <EmailPhoneForm onContinue={onContinueAfterEmailPhone} onCancel={onCancelEmailPhone} />
        ) : temporaryQuotationCreated && showQuickRegistrationModal ? (
          <QuotationGeneratedMessage t={t} />
        ) : null}
      </div>

      {/* Modal de Registro Rápido */}
      {showQuickRegistrationModal && (
        <QuickRegistrationModal
          isOpen={showQuickRegistrationModal}
          onClose={onCloseRegistrationModal}
          onSuccess={onRegistrationSuccess}
          firstName={temporaryQuotationFirstName}
          lastName={temporaryQuotationLastName}
          email={temporaryQuotationEmail}
          phone={temporaryQuotationPhone}
        />
      )}
    </>
  );
}

export const QuotationActions = memo(QuotationActionsComponent);
export default QuotationActions;
