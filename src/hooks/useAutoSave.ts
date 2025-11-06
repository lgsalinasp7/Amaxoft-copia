/**
 * Hook para Auto-guardado de Cotizaciones
 *
 * Características:
 * - Guardado automático al cambiar selecciones
 * - Debounce para evitar guardados excesivos
 * - Integración con HybridStorageService
 */

import { useEffect, useRef } from "react";
import { useQuotationStore } from "@/stores/quotation-store";

interface UseAutoSaveOptions {
  debounceMs?: number;
  enabled?: boolean;
}

export function useAutoSave(options: UseAutoSaveOptions = {}) {
  const { debounceMs = 1000, enabled = true } = options;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const {
    selectedMembership,
    selectedProducts,
    selectedContractPlan,
    clientData,
    saveCurrentMembershipData,
  } = useQuotationStore();

  useEffect(() => {
    if (!enabled || !selectedMembership) {
      return;
    }

    // Limpiar timeout anterior
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Crear nuevo timeout
    timeoutRef.current = setTimeout(() => {
      if (process.env.NODE_ENV === "development") {
        console.log("[AUTO_SAVE] Guardando datos automáticamente...");
      }
      saveCurrentMembershipData();
    }, debounceMs);

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [
    selectedMembership,
    selectedProducts,
    selectedContractPlan,
    clientData,
    saveCurrentMembershipData,
    debounceMs,
    enabled,
  ]);

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
}
