"use client";

import React, { useState, useEffect, useRef, Suspense, ReactNode } from "react";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";

interface LazySectionProps {
  children: ReactNode;
  fallback?: ReactNode;
  rootMargin?: string;
  threshold?: number;
  minHeight?: string;
  className?: string;
}

/**
 * Componente que carga contenido de forma lazy usando Intersection Observer
 * Solo carga el contenido cuando está cerca del viewport
 */
export const LazySection: React.FC<LazySectionProps> = ({
  children,
  fallback,
  rootMargin = "200px", // Cargar cuando está a 200px del viewport
  threshold = 0.1,
  minHeight = "400px",
  className = "",
}) => {
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            // Cargar contenido cuando está visible
            if (!shouldLoad) {
              setShouldLoad(true);
            }
            // Desconectar observer después de cargar
            observer.disconnect();
          }
        });
      },
      {
        rootMargin,
        threshold,
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [rootMargin, threshold, shouldLoad]);

  // Default fallback si no se proporciona uno
  const defaultFallback = (
    <div className={`w-full ${className}`} style={{ minHeight }}>
      <div className="container mx-auto px-4 py-16">
        <SkeletonLoader variant="section" />
      </div>
    </div>
  );

  return (
    <div
      ref={sectionRef}
      className={className}
      style={{ minHeight: shouldLoad ? "auto" : minHeight }}
    >
      {shouldLoad ? (
        <Suspense fallback={fallback || defaultFallback}>{children}</Suspense>
      ) : (
        <>{fallback || defaultFallback}</>
      )}
    </div>
  );
};
