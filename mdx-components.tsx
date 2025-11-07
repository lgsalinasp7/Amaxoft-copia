import type { MDXComponents } from "mdx/types";
import React from "react";

// Componente Callout estilo Microsoft Docs
type CalloutType = "info" | "warning" | "error" | "success" | "note";

const calloutStyles: Record<
  CalloutType,
  { emoji: string; bg: string; border: string; darkBg: string }
> = {
  info: {
    emoji: "ℹ️",
    bg: "#e0f2fe",
    border: "#0284c7",
    darkBg: "#0c4a6e",
  },
  warning: {
    emoji: "⚠️",
    bg: "#fef3c7",
    border: "#d97706",
    darkBg: "#78350f",
  },
  error: {
    emoji: "❌",
    bg: "#fee2e2",
    border: "#dc2626",
    darkBg: "#7f1d1d",
  },
  success: {
    emoji: "✅",
    bg: "#d1fae5",
    border: "#059669",
    darkBg: "#064e3b",
  },
  note: {
    emoji: "📝",
    bg: "#f3e8ff",
    border: "#9333ea",
    darkBg: "#581c87",
  },
};

const Callout: React.FC<{ type?: CalloutType; children: React.ReactNode }> = ({
  type = "info",
  children,
}) => {
  const style = calloutStyles[type];

  return (
    <div
      style={{
        backgroundColor: style.bg,
        borderLeft: `4px solid ${style.border}`,
        borderRadius: "6px",
        padding: "16px 20px",
        margin: "24px 0",
        display: "flex",
        gap: "12px",
        alignItems: "flex-start",
      }}
    >
      <span style={{ fontSize: "1.5rem", lineHeight: 1 }}>{style.emoji}</span>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  );
};

// Componente Steps estilo guías
const Steps: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div
      style={{
        counterReset: "step",
        marginTop: "32px",
        marginBottom: "32px",
      }}
    >
      {children}
    </div>
  );
};

const Step: React.FC<{ children: React.ReactNode; title?: string }> = ({ children, title }) => {
  return (
    <div
      style={{
        counterIncrement: "step",
        position: "relative",
        paddingLeft: "48px",
        marginBottom: "32px",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "32px",
          height: "32px",
          borderRadius: "50%",
          backgroundColor: "#166099",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: "bold",
          fontSize: "0.875rem",
        }}
      >
        <span style={{ content: "counter(step)" }}>{/* CSS counter will be rendered */}</span>
      </div>
      {title && (
        <h3
          style={{
            marginTop: 0,
            marginBottom: "12px",
            fontSize: "1.125rem",
            fontWeight: 600,
          }}
        >
          {title}
        </h3>
      )}
      <div>{children}</div>
    </div>
  );
};

// Componente Card para destacar información
const Card: React.FC<{ title?: string; children: React.ReactNode }> = ({ title, children }) => {
  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: "8px",
        padding: "20px",
        margin: "16px 0",
        backgroundColor: "#ffffff",
      }}
    >
      {title && (
        <h4
          style={{
            marginTop: 0,
            marginBottom: "12px",
            fontSize: "1rem",
            fontWeight: 600,
            color: "#166099",
          }}
        >
          {title}
        </h4>
      )}
      <div>{children}</div>
    </div>
  );
};

// Tabs para código multi-lenguaje
const Tabs: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: "8px",
        overflow: "hidden",
        margin: "24px 0",
      }}
    >
      {children}
    </div>
  );
};

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    // Componentes estándar con estilos mejorados
    h1: (props) => <h1 style={{ scrollMarginTop: "80px" }} {...props} />,
    h2: (props) => <h2 style={{ scrollMarginTop: "80px" }} {...props} />,
    h3: (props) => <h3 style={{ scrollMarginTop: "80px" }} {...props} />,

    // Componentes personalizados
    Callout,
    Steps,
    Step,
    Card,
    Tabs,

    // Spread de componentes adicionales
    ...components,
  };
}
