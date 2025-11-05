import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Función utilitaria para combinar clases de Tailwind CSS
 * Combina clsx con tailwind-merge para manejar correctamente
 * las clases duplicadas y conflictivas
 * 
 * @param inputs - Clases de Tailwind CSS o arrays de clases
 * @returns String con las clases combinadas
 * 
 * @example
 * ```tsx
 * cn("px-4", "py-2", "bg-blue-500")
 * cn("px-4", conditionalClass && "py-2")
 * ```
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}









