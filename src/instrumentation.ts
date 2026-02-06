/**
 * Next.js Instrumentation
 *
 * Este archivo se ejecuta una vez al inicio del servidor.
 * Útil para inicialización, validación de entorno, y configuración global.
 */

import { validateEnvOnStartup } from "@/lib/env-validation";

/**
 * Valida las variables de entorno al iniciar el servidor
 * Solo valida en producción para evitar interrumpir desarrollo
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Validar variables de entorno solo en producción
    // En desarrollo, solo mostrar advertencias
    validateEnvOnStartup(process.env.NODE_ENV === "production");
  }
}
