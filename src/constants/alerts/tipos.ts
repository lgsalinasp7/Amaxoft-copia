/**
 * Configuración de Tipos de Alertas
 *
 * Define los tipos de alertas y sus características.
 */

import {
  Clock,
  AlertTriangle,
  Lock,
  DollarSign,
  type LucideIcon,
} from "lucide-react";

/**
 * Tipos de alertas disponibles
 */
export const ALERT_TYPES = [
  "RETRASO",
  "VENCIMIENTO",
  "BLOQUEADA",
  "SOBRE_PRESUPUESTO",
] as const;

/**
 * Tipo para tipos de alertas
 */
export type AlertType = (typeof ALERT_TYPES)[number];

/**
 * Configuración visual para cada tipo de alerta
 */
export interface AlertTypeConfig {
  /** Icono de Lucide */
  icon: LucideIcon;
  /** Etiqueta para mostrar */
  label: string;
  /** Color del icono */
  color: string;
  /** Descripción */
  description: string;
}

/**
 * Configuración de tipos de alertas
 */
export const ALERT_TYPE_CONFIG: Record<AlertType, AlertTypeConfig> = {
  RETRASO: {
    icon: Clock,
    label: "Retraso",
    color: "text-red-500",
    description: "Actividad o entrega retrasada",
  },
  VENCIMIENTO: {
    icon: AlertTriangle,
    label: "Vencimiento",
    color: "text-orange-500",
    description: "Plazo próximo a vencer",
  },
  BLOQUEADA: {
    icon: Lock,
    label: "Bloqueada",
    color: "text-yellow-500",
    description: "Actividad bloqueada por dependencias",
  },
  SOBRE_PRESUPUESTO: {
    icon: DollarSign,
    label: "Presupuesto",
    color: "text-purple-500",
    description: "Exceso de presupuesto detectado",
  },
} as const;

/**
 * Obtiene la configuración de un tipo de alerta
 */
export function getAlertTypeConfig(type: AlertType): AlertTypeConfig {
  return ALERT_TYPE_CONFIG[type];
}

/**
 * Opciones para select de tipos de alerta
 */
export const ALERT_TYPE_OPTIONS = [
  { value: "all", label: "Todos los tipos" },
  ...ALERT_TYPES.map((type) => ({
    value: type,
    label: ALERT_TYPE_CONFIG[type].label,
  })),
] as const;

/**
 * Opciones para select de severidad
 */
export const SEVERITY_OPTIONS = [
  { value: "all", label: "Todas" },
  { value: "CRITICA", label: "Crítica" },
  { value: "ALTA", label: "Alta" },
  { value: "MEDIA", label: "Media" },
  { value: "BAJA", label: "Baja" },
] as const;

