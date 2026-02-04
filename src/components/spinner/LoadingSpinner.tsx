import React from "react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
}

/**
 * Componente de loading animado con el logo de AMAXOFT
 * Fondo transparente - solo muestra el logo con spinner
 *
 * @example
 * // Uso basico
 * <LoadingSpinner />
 *
 * // Tamaños: "sm" | "md" | "lg"
 * <LoadingSpinner size="lg" />
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = "md" }) => {
  const sizeConfig = {
    sm: { logo: 80, spinner: 120 },
    md: { logo: 140, spinner: 200 },
    lg: { logo: 200, spinner: 280 },
  };

  const config = sizeConfig[size];

  return (
    <div style={styles.container}>
      {/* Main spinner ring */}
      <div
        style={{
          ...styles.spinnerContainer,
          width: config.spinner,
          height: config.spinner,
        }}
      >
        <svg
          width={config.spinner}
          height={config.spinner}
          viewBox={`0 0 ${config.spinner} ${config.spinner}`}
          style={styles.spinnerSvg}
        >
          <defs>
            <linearGradient id="spinnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="1" />
              <stop offset="50%" stopColor="#dc2626" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <circle
            cx={config.spinner / 2}
            cy={config.spinner / 2}
            r={config.spinner / 2 - 10}
            fill="none"
            stroke="url(#spinnerGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="90 270"
          />
        </svg>
      </div>

      {/* Secondary dashed ring */}
      <div
        style={{
          ...styles.dashedRingContainer,
          width: config.spinner - 40,
          height: config.spinner - 40,
        }}
      >
        <svg
          width={config.spinner - 40}
          height={config.spinner - 40}
          viewBox={`0 0 ${config.spinner - 40} ${config.spinner - 40}`}
        >
          <circle
            cx={(config.spinner - 40) / 2}
            cy={(config.spinner - 40) / 2}
            r={(config.spinner - 40) / 2 - 10}
            fill="none"
            stroke="rgba(59, 130, 246, 0.2)"
            strokeWidth="1"
            strokeDasharray="8 12"
          />
        </svg>
      </div>

      {/* Logo */}
      <div style={styles.logoContainer}>
        <img
          src="/LOGOAMAXOFT.png"
          alt="AMAXOFT"
          style={{
            width: config.logo,
            height: "auto",
            filter: "drop-shadow(0 4px 20px rgba(0, 0, 0, 0.3))",
            animation: "pulse 2s ease-in-out infinite",
          }}
        />
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spinReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.03); }
        }
      `}</style>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "transparent",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
    zIndex: 9999,
    pointerEvents: "none",
  },
  spinnerContainer: {
    position: "absolute",
    animation: "spin 2s linear infinite",
  },
  spinnerSvg: {
    filter: "drop-shadow(0 0 8px rgba(59, 130, 246, 0.5))",
  },
  dashedRingContainer: {
    position: "absolute",
    animation: "spinReverse 4s linear infinite",
  },
  logoContainer: {
    position: "relative",
    zIndex: 10,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
};

export default LoadingSpinner;
