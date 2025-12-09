"use client";

import { useEffect } from "react";
import { useI18n } from "@/hooks/useI18n";

/**
 * Componente que actualiza dinámicamente el atributo lang del HTML
 * para evitar problemas de hidratación en React
 */
export function LanguageAttribute() {
  const { currentLanguage } = useI18n();

  useEffect(() => {
    // Actualizar el atributo lang del elemento HTML
    if (typeof document !== "undefined") {
      document.documentElement.lang = currentLanguage;
    }
  }, [currentLanguage]);

  // Este componente no renderiza nada
  return null;
}

