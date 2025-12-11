"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";

interface FormErrorMessageProps {
  message: string;
  className?: string;
  showIcon?: boolean;
}

/**
 * Componente para mostrar mensajes de error consistentes en formularios
 * Estilos unificados con animación de aparición
 */
export function FormErrorMessage({
  message,
  className,
  showIcon = true,
}: FormErrorMessageProps) {
  if (!message) return null;

  return (
    <div
      className={cn(
        "flex items-center gap-2 text-sm text-red-600 mt-1 animate-in fade-in slide-in-from-top-1 duration-200",
        className
      )}
      role="alert"
      aria-live="polite"
    >
      {showIcon && <AlertCircle className="w-4 h-4 flex-shrink-0" />}
      <span>{message}</span>
    </div>
  );
}

