import React from "react";
import { DocsThemeConfig } from "nextra-theme-docs";

// Logo profesional mejorado
const Logo = () => (
  <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 600 }}>
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0 }}
    >
      <rect width="32" height="32" rx="6" fill="#166099" />
      <path
        d="M8 20V12L16 8L24 12V20L16 24L8 20Z"
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16 16L24 12M16 16L8 12M16 16V24"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
      <span style={{ fontSize: "1.1rem", color: "var(--nx-text-primary)" }}>Amaxoft Admin</span>
      <span style={{ fontSize: "0.75rem", color: "var(--nx-text-secondary)", fontWeight: 400 }}>
        Documentación Técnica
      </span>
    </div>
  </div>
);

const config: DocsThemeConfig = {
  logo: <Logo />,

  // Configuración del proyecto
  project: {
    link: "https://github.com/tu-organizacion/amaxoft-admin",
  },

  chat: {
    link: "https://discord.gg/tu-servidor", // Opcional: agregar Discord
  },

  docsRepositoryBase: "https://github.com/tu-organizacion/amaxoft-admin/tree/main/pages",

  // SEO mejorado
  useNextSeoProps() {
    return {
      titleTemplate: "%s – Amaxoft Admin Docs",
    };
  },

  // Head con más metadatos
  head: (
    <>
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta httpEquiv="Content-Language" content="es" />
      <meta
        name="description"
        content="Documentación técnica completa del sistema de administración Amaxoft. Guías, API reference, arquitectura y más."
      />
      <meta name="og:title" content="Amaxoft Admin - Documentación Técnica" />
      <meta
        name="og:description"
        content="Documentación técnica completa del sistema de administración Amaxoft"
      />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@amaxoft" />
      <meta name="apple-mobile-web-app-title" content="Amaxoft Docs" />
      <link rel="icon" href="/LOGOAMAXOFT.png" />
    </>
  ),

  // Colores personalizados del tema (azul Amaxoft)
  primaryHue: 210,
  primarySaturation: 85,

  // Sidebar mejorado estilo Microsoft Docs
  sidebar: {
    titleComponent({ title, type }) {
      if (type === "separator") {
        return (
          <div
            style={{
              fontWeight: 700,
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "var(--nx-text-secondary)",
              marginTop: "24px",
              marginBottom: "8px",
              paddingLeft: "8px",
            }}
          >
            {title}
          </div>
        );
      }
      return <>{title}</>;
    },
    defaultMenuCollapseLevel: 1,
    toggleButton: true,
    autoCollapse: false,
  },

  // TOC (Tabla de contenidos) mejorada
  toc: {
    title: "En esta página",
    backToTop: true,
    float: true,
    extraContent: () => (
      <div
        style={{
          marginTop: "24px",
          paddingTop: "16px",
          borderTop: "1px solid var(--nx-border-color)",
          fontSize: "0.875rem",
        }}
      >
        <a
          href="https://github.com/tu-organizacion/amaxoft-admin/issues/new"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: "var(--nx-text-secondary)",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <span>📝</span>
          <span>¿Encontraste un error?</span>
        </a>
      </div>
    ),
  },

  // Footer profesional
  footer: {
    text: (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <span style={{ color: "var(--nx-text-secondary)", fontSize: "0.875rem" }}>
            {new Date().getFullYear()} © Amaxoft Admin. Todos los derechos reservados.
          </span>
          <div style={{ display: "flex", gap: "16px", fontSize: "0.875rem" }}>
            <a href="/politica-datos-personales" style={{ color: "var(--nx-text-secondary)" }}>
              Privacidad
            </a>
            <a href="/terminos-condiciones" style={{ color: "var(--nx-text-secondary)" }}>
              Términos
            </a>
            <a href="mailto:soporte@amaxoft.com" style={{ color: "var(--nx-text-secondary)" }}>
              Soporte
            </a>
          </div>
        </div>
      </div>
    ),
  },

  // Navegación mejorada
  navigation: {
    prev: true,
    next: true,
  },

  // Links de edición y feedback
  editLink: {
    text: "✏️ Editar esta página en GitHub",
  },

  feedback: {
    content: "❓ ¿Te fue útil esta página?",
    labels: "feedback",
  },

  // Búsqueda mejorada
  search: {
    placeholder: "Buscar documentación... (Ctrl+K)",
    loading: "Cargando...",
    emptyResult: (
      <div style={{ textAlign: "center", padding: "32px" }}>
        <p style={{ fontSize: "1.2rem", marginBottom: "8px" }}>🔍</p>
        <p style={{ color: "var(--nx-text-secondary)" }}>No se encontraron resultados</p>
      </div>
    ),
    error: "Error al buscar",
  },

  // Timestamp de Git
  gitTimestamp: ({ timestamp }) => (
    <div
      style={{
        fontSize: "0.875rem",
        color: "var(--nx-text-secondary)",
        marginTop: "24px",
        paddingTop: "16px",
        borderTop: "1px solid var(--nx-border-color)",
      }}
    >
      Última actualización:{" "}
      {timestamp.toLocaleDateString("es-ES", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })}
    </div>
  ),

  // Banner informativo (se puede remover después)
  banner: {
    key: "v1-release",
    text: (
      <a href="/docs" style={{ textDecoration: "none" }}>
        <span
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
        >
          <span>🎉</span>
          <span>Nueva documentación técnica disponible - Explora las guías →</span>
        </span>
      </a>
    ),
    dismissible: true,
  },

  // Configuración adicional
  darkMode: true,
  nextThemes: {
    defaultTheme: "system",
  },

  // Sin i18n por ahora (solo español)
  i18n: [],
};

export default config;
