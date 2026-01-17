/**
 * Módulo de Logging - Infrastructure
 *
 * Re-exporta funcionalidades de logging desde su ubicación original.
 * La implementación se mantiene en src/lib por compatibilidad con Edge/Node runtimes.
 */

// Re-exportar logger y tipos
export { logger } from "@/lib/logger";
export type { LogContext, LogLevel, LoggerInterface } from "@/lib/logger";
