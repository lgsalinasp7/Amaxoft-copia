/**
 * Cola de emails para procesamiento asíncrono
 * Usa setImmediate para no bloquear el thread principal
 * En producción, considerar usar BullMQ con Redis
 */

import { EmailService } from "@/services/emailService";
import { logger } from "@/lib/logger";

type EmailJobType = "welcome" | "quotation" | "notification" | "credentials";

interface EmailJob {
  type: EmailJobType;
  data: {
    user?: any;
    quotation?: any;
    [key: string]: any;
  };
}

class EmailQueue {
  private queue: EmailJob[] = [];
  private processing = false;

  /**
   * Agregar trabajo a la cola
   */
  async add(type: EmailJobType, data: EmailJob["data"]): Promise<void> {
    this.queue.push({ type, data });

    // Procesar inmediatamente si no hay otro proceso en curso
    if (!this.processing) {
      this.processQueue();
    }
  }

  /**
   * Procesar cola de forma asíncrona
   */
  private async processQueue(): Promise<void> {
    if (this.queue.length === 0) {
      this.processing = false;
      return;
    }

    this.processing = true;

    // Usar setImmediate para no bloquear el event loop
    setImmediate(async () => {
      const job = this.queue.shift();
      if (!job) {
        this.processing = false;
        return;
      }

      try {
        await this.processJob(job);
      } catch (error) {
        logger.error({ error, jobType: job.type }, "Error processing email job");
      }

      // Procesar siguiente trabajo
      this.processQueue();
    });
  }

  /**
   * Procesar un trabajo específico
   */
  private async processJob(job: EmailJob): Promise<void> {
    switch (job.type) {
      case "welcome":
        if (job.data.user && job.data.quotation) {
          await EmailService.sendWelcomeWithQuotation(job.data.user, job.data.quotation);
        }
        break;

      case "quotation":
        // Implementar otros tipos de emails según necesidad
        logger.warn({ job }, "Email type not implemented");
        break;

      case "notification":
        // Implementar otros tipos de emails según necesidad
        logger.warn({ job }, "Email type not implemented");
        break;

      case "credentials":
        // Email de credenciales para usuarios creados por administrador
        if (job.data.user && job.data.tempPassword) {
          await EmailService.sendUserCredentials(job.data.user, job.data.tempPassword, {
            role: job.data.role || "USST",
            hasDashboardAccess: job.data.hasDashboardAccess || false,
            createdByAdmin: job.data.createdByAdmin || "Administrador",
          });
        }
        break;

      default:
        logger.error({ job }, "Unknown email job type");
    }
  }
}

// Singleton instance
export const emailQueue = new EmailQueue();
