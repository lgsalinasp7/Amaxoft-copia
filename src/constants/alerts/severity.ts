/**
 * Configuración de Severidades de Alertas
 *
 * Define los colores, iconos y estilos para cada nivel de severidad.
 */

import {
  XCircle,
  AlertTriangle,
  AlertCircle,
  Info,
  type LucideIcon,
} from "lucide-react";

/**
 * Niveles de severidad disponibles
 */
export const SEVERITY_LEVELS = ["CRITICA", "ALTA", "MEDIA", "BAJA"] as const;

/**
 * Tipo para niveles de severidad
 */
export type SeverityLevel = (typeof SEVERITY_LEVELS)[number];

/**
 * Configuración visual para cada nivel de severidad
 */
export interface SeverityConfig {
  /** Icono de Lucide */
  icon: LucideIcon;
  /** Color del texto */
  color: string;
  /** Color de fondo */
  bg: string;
  /** Color del borde */
  border: string;
  /** Estilo del badge */
  badge: string;
  /** Etiqueta para mostrar */
  label: string;
  /** Descripción */
  description: string;
}

/**
 * Configuración de severidades
 */
export const SEVERITY_CONFIG: Record<SeverityLevel, SeverityConfig> = {
  CRITICA: {
    icon: XCircle,
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    badge: "bg-red-100 text-red-700",
    label: "Crítica",
    description: "Requiere atención inmediata",
  },
  ALTA: {
    icon: AlertTriangle,
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200",
    badge: "bg-orange-100 text-orange-700",
    label: "Alta",
    description: "Atención prioritaria requerida",
  },
  MEDIA: {
    icon: AlertCircle,
    color: "text-yellow-600",
    bg: "bg-yellow-50",
    border: "border-yellow-200",
    badge: "bg-yellow-100 text-yellow-700",
    label: "Media",
    description: "Debe revisarse pronto",
  },
  BAJA: {
    icon: Info,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    badge: "bg-blue-100 text-blue-700",
    label: "Baja",
    description: "Informativo",
  },
} as const;

/**
 * Obtiene la configuración de severidad
 */
export function getSeverityConfig(severity: SeverityLevel): SeverityConfig {
  return SEVERITY_CONFIG[severity];
}

/**
 * Obtiene el orden de prioridad (menor es más crítico)
 */
export function getSeverityPriority(severity: SeverityLevel): number {
  const priorities: Record<SeverityLevel, number> = {
    CRITICA: 1,
    ALTA: 2,
    MEDIA: 3,
    BAJA: 4,
  };
  return priorities[severity];
}

/**
 * Compara dos severidades (retorna negativo si a es más crítico)
 */
export function compareSeverity(a: SeverityLevel, b: SeverityLevel): number {
  return getSeverityPriority(a) - getSeverityPriority(b);
}

