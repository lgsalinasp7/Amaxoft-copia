"use client";

import { useTranslation as useTranslationOriginal } from "react-i18next";
import i18n from "@/i18n/config";

/**
 * Hook personalizado para traducciones
 * Wrapper sobre useTranslation de react-i18next con utilidades adicionales
 */
export const useI18n = () => {
  const { t, i18n: i18nInstance } = useTranslationOriginal();

  /**
   * Cambiar idioma de la aplicación
   */
  const changeLanguage = async (language: "es" | "en") => {
    await i18nInstance.changeLanguage(language);
  };

  /**
   * Obtener el idioma actual
   */
  const currentLanguage = i18nInstance.language || "es";

  /**
   * Verificar si es un idioma específico
   */
  const isLanguage = (language: "es" | "en") => currentLanguage === language;

  return {
    t,
    changeLanguage,
    currentLanguage,
    isLanguage,
    i18n: i18nInstance,
  };
};

/**
 * Función para obtener traducciones fuera de componentes React
 */
export const translate = (key: string): string => {
  return i18n.t(key);
};

/**
 * Función para cambiar idioma fuera de componentes React
 */
export const changeLanguage = async (language: "es" | "en") => {
  await i18n.changeLanguage(language);
};
