"use client";

import React, { useState } from "react";
import { MembershipPlan as CoreMembershipPlan } from "@/types/membership";
import { MembershipModal } from "../MembershipModal";
import { MembershipBackgroundDecorations } from "./MembershipBackgroundDecorations";
import { MembershipHeader } from "./MembershipHeader";
import { MembershipPlansGrid } from "./MembershipPlansGrid";
import { useMemberships } from "./hooks/useMemberships";
import { useQuotationStore } from "@/stores/quotation-store";
import { useI18n } from "@/hooks/useI18n";

interface MembershipSectionProps {
  onLoginClick?: () => void;
  onRegisterClick?: () => void;
}

export const MembershipSection: React.FC<MembershipSectionProps> = ({
  onLoginClick,
  onRegisterClick,
}) => {
  const { t } = useI18n();
  // Cargar membresías dinámicamente desde la API
  const { memberships, isLoading, error } = useMemberships();

  // Store de cotizaciones con nuevo sistema híbrido
  const { selectedMembership, selectNewMembership, openModal, isOpen, closeModal } =
    useQuotationStore();

  const handlePlanClick = (planId: string) => {
    const plan = memberships.find((p) => p.id === planId);
    if (plan) {
      // Limpiar datos y seleccionar nueva membresía
      selectNewMembership(plan);
      // Abrir el modal con la membresía seleccionada
      openModal(plan);
    }
  };

  const closeDetailModal = () => {
    // Cerrar el modal usando el store
    closeModal();
  };

  return (
    <section
      id="membresia"
      aria-label="Sección de membresías disponibles"
      aria-busy={isLoading}
      className="pt-20 sm:pt-24 md:pt-28 lg:pt-32 pb-16 bg-slate-50 relative overflow-hidden"
      data-testid="membership-section"
    >
      <MembershipBackgroundDecorations />

      <div className="container mx-auto px-4 relative z-10">
        <MembershipHeader />

        {/* Estados de carga y error */}
        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amaxoft-blue"></div>
            <span className="ml-4 text-slate-600 text-lg">{t("membership.loading")}</span>
          </div>
        )}

        {error && (
          <div className="max-w-2xl mx-auto mb-8">
            <div
              className={`border rounded-xl p-6 ${
                error.includes("datos estáticos")
                  ? "bg-yellow-50 border-yellow-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              <h3
                className={`font-bold text-lg mb-2 ${
                  error.includes("datos estáticos") ? "text-yellow-800" : "text-red-800"
                }`}
              >
                {error.includes("datos estáticos")
                  ? "Modo Offline - Usando datos estáticos"
                  : t("membership.error")}
              </h3>
              <p className={error.includes("datos estáticos") ? "text-yellow-700" : "text-red-600"}>
                {error}
              </p>
              {error.includes("datos estáticos") && (
                <p className="text-yellow-600 text-sm mt-2">
                  Las membresías se muestran desde el caché local. Algunos datos pueden estar
                  desactualizados.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Grid de planes */}
        {!isLoading && memberships.length > 0 && (
          <MembershipPlansGrid onPlanClick={handlePlanClick} memberships={memberships} />
        )}

        {!isLoading && memberships.length === 0 && !error?.includes("datos estáticos") && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
              <h3 className="text-yellow-800 font-bold text-lg mb-2">
                ⚠️ {t("membership.noMemberships")}
              </h3>
              <p className="text-yellow-600">
                Por favor, agrega membresías desde el panel de administración.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Modal de detalles - solo mostrar si está abierto */}
      {isOpen && selectedMembership && (
        <MembershipModal selectedPlan={selectedMembership} onClose={closeDetailModal} />
      )}
    </section>
  );
};
