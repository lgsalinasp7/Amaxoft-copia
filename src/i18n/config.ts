import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Importar traducciones
import es from "./locales/es.json";
import en from "./locales/en.json";

const resources = {
  es: {
    translation: es,
  },
  en: {
    translation: en,
  },
};

i18n
  // Detectar idioma del navegador/localStorage
  .use(LanguageDetector)
  // Pasar la instancia i18n a react-i18next
  .use(initReactI18next)
  // Inicializar i18next
  .init({
    resources,
    fallbackLng: "es", // Idioma por defecto
    lng: "es", // Idioma inicial
    debug: process.env.NODE_ENV === "development", // Debug en desarrollo

    interpolation: {
      escapeValue: false, // React ya maneja el escape
    },

    detection: {
      // Orden de detección: localStorage > navigator
      order: ["localStorage", "navigator"],
      // Cache del idioma en localStorage
      caches: ["localStorage"],
      // Key para guardar en localStorage
      lookupLocalStorage: "i18nextLng",
    },

    react: {
      useSuspense: false, // Desactivar suspense para evitar problemas con SSR
    },
  });

// Asegurar que el idioma se guarde correctamente cuando cambia
i18n.on("languageChanged", (lng) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("i18nextLng", lng);
  }
});

export default i18n;
