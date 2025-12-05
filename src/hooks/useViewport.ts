"use client";

import { useState, useEffect, useMemo } from "react";

interface ViewportDimensions {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  sidebarWidth: number;
  containerMaxWidth: number;
  baseFontSize: number;
  spacingUnit: number;
}

/**
 * Hook para detectar y calcular dimensiones del viewport en tiempo real
 * Implementa cálculos dinámicos para diseño adaptativo fluido
 */
export function useViewport(): ViewportDimensions {
  const [dimensions, setDimensions] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1920,
    height: typeof window !== "undefined" ? window.innerHeight : 1080,
  });

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const handleResize = () => {
      // Debounce para optimizar rendimiento (150ms)
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setDimensions({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      }, 150);
    };

    // Establecer dimensiones iniciales
    if (typeof window !== "undefined") {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  // Cálculos memoizados para optimizar rendimiento
  const viewportData = useMemo(() => {
    const { width, height } = dimensions;

    // Breakpoints
    const isMobile = width < 640;
    const isTablet = width >= 640 && width < 1024;
    const isDesktop = width >= 1024;

    // Sidebar width: escala entre 200px - 320px según viewport
    // Usa 12vw como base, pero limita entre min y max
    // Coincide exactamente con clamp(200px, 12vw, 320px) del CSS
    const sidebarWidth = Math.max(
      200,
      Math.min(320, width * 0.12)
    );

    // Container max width: escala entre 1200px - 1600px según viewport
    // Más ancho en pantallas grandes, más estrecho en laptops
    const containerMaxWidth = Math.max(
      1200,
      Math.min(1600, width * 0.85)
    );

    // Base font size: escala suavemente según viewport
    // Usa clamp equivalente: entre 14px (0.875rem) y 16px (1rem)
    const baseFontSize = Math.max(
      14,
      Math.min(16, 14 + (width - 320) * 0.002)
    );

    // Spacing unit: escala proporcionalmente
    // Base de 4px, escala hasta 6px en pantallas grandes
    const spacingUnit = Math.max(
      4,
      Math.min(6, 4 + (width - 320) * 0.001)
    );

    return {
      width,
      height,
      isMobile,
      isTablet,
      isDesktop,
      sidebarWidth,
      containerMaxWidth,
      baseFontSize,
      spacingUnit,
    };
  }, [dimensions]);

  return viewportData;
}

