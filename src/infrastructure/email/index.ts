/**
 * Módulo de Email - Infrastructure
 *
 * Re-exporta funcionalidades de email desde su ubicación original.
 * La implementación se mantiene en src/lib y src/services por compatibilidad.
 */

// Re-exportar cola de emails
export { emailQueue } from "@/lib/email-queue";

// Re-exportar servicio de emails
export { EmailService } from "@/services/emailService";
