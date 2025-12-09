"use client";

import { useState, useEffect } from "react";
import { useTranslation as useTranslationOriginal } from "react-i18next";
import i18n from "@/i18n/config";

/**
 * Hook personalizado para traducciones
 * Wrapper sobre useTranslation de react-i18next con utilidades adicionales
 */
export const useI18n = () => {
  const { t, i18n: i18nInstance } = useTranslationOriginal();
  const [currentLanguage, setCurrentLanguage] = useState<string>(
    i18nInstance.language || "es"
  );

  // Función para normalizar el idioma (es-ES -> es, en-US -> en)
  const normalizeLanguage = (lng: string): "es" | "en" => {
    if (lng.startsWith("es")) return "es";
    if (lng.startsWith("en")) return "en";
    return "es"; // Por defecto español
  };

  // Escuchar cambios en el idioma para actualizar el estado
  useEffect(() => {
    const handleLanguageChanged = (lng: string) => {
      const normalized = normalizeLanguage(lng);
      setCurrentLanguage(normalized);
    };

    i18nInstance.on("languageChanged", handleLanguageChanged);

    // Establecer el idioma inicial
    const initialLang = normalizeLanguage(i18nInstance.language || "es");
    setCurrentLanguage(initialLang);

    return () => {
      i18nInstance.off("languageChanged", handleLanguageChanged);
    };
  }, [i18nInstance]);

  /**
   * Cambiar idioma de la aplicación
   */
  const changeLanguage = async (language: "es" | "en") => {
    await i18nInstance.changeLanguage(language);
    // El estado se actualizará automáticamente por el listener
  };

  /**
   * Verificar si es un idioma específico
   */
  const isLanguage = (language: "es" | "en") => currentLanguage === language;

  return {
    t,
    changeLanguage,
    currentLanguage: currentLanguage as "es" | "en",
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
