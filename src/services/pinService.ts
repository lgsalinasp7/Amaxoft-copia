import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import crypto from "crypto";
import { EmailService } from "./emailService";

export interface PinData {
  id: string;
  quotationId: string;
  pin: string;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  isBlocked: boolean;
  blockedUntil?: Date;
  createdAt: Date;
}

export class PinService {
  private static readonly PIN_LENGTH = 6;
  private static readonly EXPIRATION_MINUTES = 15;
  private static readonly MAX_ATTEMPTS = 3;
  private static readonly BLOCK_DURATION_MINUTES = 30;

  /**
   * Genera un PIN de 6 dígitos
   */
  private static generatePin(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  /**
   * Crea un nuevo PIN para una cotización
   */
  static async createPin(quotationId: string, createdBy: string): Promise<PinData> {
    try {
      // Verificar que la cotización existe y está en estado correcto
      const quotation = await prisma.quotation.findUnique({
        where: { id: quotationId },
      });

      if (!quotation) {
        throw new Error("Cotización no encontrada");
      }

      if (!["ASSIGNED", "PENDING_AUTHORIZATION"].includes(quotation.status)) {
        throw new Error("La cotización no está en estado válido para generar PIN");
      }

      // Eliminar PINs existentes para esta cotización
      await prisma.quotationPin.deleteMany({
        where: { quotationId },
      });

      // Generar nuevo PIN
      const pin = this.generatePin();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + this.EXPIRATION_MINUTES);

      // Crear PIN en la base de datos
      const pinRecord = await prisma.quotationPin.create({
        data: {
          quotationId,
          pin,
          expiresAt,
          attempts: 0,
          maxAttempts: this.MAX_ATTEMPTS,
          isBlocked: false,
          createdBy,
        },
      });

      logger.info({ quotationId, pinLength: pin.length }, "PIN created for quotation");

      // Enviar email con el PIN
      logger.debug({ quotationId }, "Sending PIN email");
      try {
        // Obtener datos de la cotización y usuario
        const quotation = await prisma.quotation.findUnique({
          where: { id: quotationId },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                customId: true,
              },
            },
          },
        });

        if (quotation && quotation.user) {
          await EmailService.sendAuthorizationPin(
            {
              id: quotation.user.id,
              name: quotation.user.name || "Usuario",
              email: quotation.user.email,
              customId: quotation.user.customId,
            },
            {
              id: quotation.id,
              consecutiveNumber: quotation.consecutiveNumber,
              clientName: quotation.clientName,
              clientEmail: quotation.clientEmail,
              finalTotal: Number(quotation.finalTotal),
              status: quotation.status,
              createdAt: quotation.createdAt,
            },
            pin
          );
          logger.info({ quotationId }, "PIN email sent successfully");
        }
      } catch (emailError) {
        logger.warn(
          {
            quotationId,
            error: emailError instanceof Error ? emailError.message : String(emailError),
          },
          "Failed to send PIN email"
        );
        // No fallar la creación del PIN si el email falla
      }

      return {
        id: pinRecord.id,
        quotationId: pinRecord.quotationId,
        pin: pinRecord.pin,
        expiresAt: pinRecord.expiresAt,
        attempts: pinRecord.attempts,
        maxAttempts: pinRecord.maxAttempts,
        isBlocked: pinRecord.isBlocked,
        blockedUntil: pinRecord.blockedUntil || undefined || undefined,
        createdAt: pinRecord.createdAt,
      };
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error), quotationId },
        "Error creando PIN"
      );
      throw error;
    }
  }

  /**
   * Valida un PIN para una cotización
   */
  static async validatePin(
    quotationId: string,
    pin: string
  ): Promise<{
    isValid: boolean;
    isExpired: boolean;
    isBlocked: boolean;
    attemptsRemaining: number;
    message: string;
  }> {
    try {
      // Obtener el PIN de la cotización
      const pinRecord = await prisma.quotationPin.findFirst({
        where: { quotationId },
        orderBy: { createdAt: "desc" },
      });

      if (!pinRecord) {
        return {
          isValid: false,
          isExpired: false,
          isBlocked: false,
          attemptsRemaining: 0,
          message: "No hay PIN generado para esta cotización",
        };
      }

      const now = new Date();

      // Verificar si está bloqueado
      if (pinRecord.isBlocked) {
        if (pinRecord.blockedUntil && now < pinRecord.blockedUntil) {
          const remainingMinutes = Math.ceil(
            (pinRecord.blockedUntil.getTime() - now.getTime()) / (1000 * 60)
          );
          return {
            isValid: false,
            isExpired: false,
            isBlocked: true,
            attemptsRemaining: 0,
            message: `PIN bloqueado. Intenta nuevamente en ${remainingMinutes} minutos`,
          };
        } else {
          // Desbloquear si ya pasó el tiempo de bloqueo
          await prisma.quotationPin.update({
            where: { id: pinRecord.id },
            data: {
              isBlocked: false,
              blockedUntil: null,
              attempts: 0,
            },
          });
        }
      }

      // Verificar si está expirado
      if (now > pinRecord.expiresAt) {
        return {
          isValid: false,
          isExpired: true,
          isBlocked: false,
          attemptsRemaining: 0,
          message: "PIN expirado. Solicita uno nuevo",
        };
      }

      // Verificar si se agotaron los intentos
      if (pinRecord.attempts >= pinRecord.maxAttempts) {
        return {
          isValid: false,
          isExpired: false,
          isBlocked: true,
          attemptsRemaining: 0,
          message: "Se agotaron los intentos. PIN bloqueado temporalmente",
        };
      }

      // Validar el PIN
      const isValid = pinRecord.pin === pin;

      if (isValid) {
        // PIN correcto - eliminar el registro
        await prisma.quotationPin.delete({
          where: { id: pinRecord.id },
        });

        // Actualizar estado de la cotización a AUTORIZADA
        await prisma.quotation.update({
          where: { id: quotationId },
          data: {
            status: "AUTHORIZED",
            authorizedBy: "CLIENT",
            authorizedAt: now,
            updatedAt: now,
          },
        });

        // Crear historial de estado
        await prisma.quotationStatusHistory.create({
          data: {
            quotationId,
            status: "AUTHORIZED",
            changedBy: "CLIENT",
            reason: "Autorizada por cliente con PIN válido",
            changedAt: now,
          },
        });

        logger.info({ quotationId }, "PIN validated successfully, quotation authorized");

        return {
          isValid: true,
          isExpired: false,
          isBlocked: false,
          attemptsRemaining: pinRecord.maxAttempts - pinRecord.attempts - 1,
          message: "PIN válido. Cotización autorizada",
        };
      } else {
        // PIN incorrecto - incrementar intentos
        const newAttempts = pinRecord.attempts + 1;
        const shouldBlock = newAttempts >= pinRecord.maxAttempts;

        const updateData: any = {
          attempts: newAttempts,
        };

        if (shouldBlock) {
          const blockedUntil = new Date();
          blockedUntil.setMinutes(blockedUntil.getMinutes() + this.BLOCK_DURATION_MINUTES);
          updateData.isBlocked = true;
          updateData.blockedUntil = blockedUntil;
        }

        await prisma.quotationPin.update({
          where: { id: pinRecord.id },
          data: updateData,
        });

        const attemptsRemaining = pinRecord.maxAttempts - newAttempts;

        if (shouldBlock) {
          logger.warn(
            { quotationId, attempts: newAttempts },
            "PIN bloqueado por intentos fallidos"
          );
          return {
            isValid: false,
            isExpired: false,
            isBlocked: true,
            attemptsRemaining: 0,
            message: `PIN incorrecto. Se agotaron los intentos. Bloqueado por ${this.BLOCK_DURATION_MINUTES} minutos`,
          };
        } else {
          logger.warn(
            { quotationId, attempts: newAttempts, maxAttempts: pinRecord.maxAttempts },
            "PIN incorrecto"
          );
          return {
            isValid: false,
            isExpired: false,
            isBlocked: false,
            attemptsRemaining,
            message: `PIN incorrecto. Te quedan ${attemptsRemaining} intentos`,
          };
        }
      }
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error), quotationId },
        "Error validando PIN"
      );
      throw error;
    }
  }

  /**
   * Obtiene el estado actual del PIN de una cotización
   */
  static async getPinStatus(quotationId: string): Promise<{
    hasPin: boolean;
    isExpired: boolean;
    isBlocked: boolean;
    attemptsRemaining: number;
    expiresAt?: Date;
    blockedUntil?: Date;
  }> {
    try {
      const pinRecord = await prisma.quotationPin.findFirst({
        where: { quotationId },
        orderBy: { createdAt: "desc" },
      });

      if (!pinRecord) {
        return {
          hasPin: false,
          isExpired: false,
          isBlocked: false,
          attemptsRemaining: 0,
        };
      }

      const now = new Date();
      const isExpired = now > pinRecord.expiresAt;
      const isBlocked =
        pinRecord.isBlocked && pinRecord.blockedUntil && now < pinRecord.blockedUntil;
      const attemptsRemaining = pinRecord.maxAttempts - pinRecord.attempts;

      return {
        hasPin: true,
        isExpired,
        isBlocked: isBlocked || false,
        attemptsRemaining: Math.max(0, attemptsRemaining),
        expiresAt: pinRecord.expiresAt,
        blockedUntil: pinRecord.blockedUntil || undefined,
      };
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error), quotationId },
        "Error obteniendo estado del PIN"
      );
      throw error;
    }
  }

  /**
   * Desbloquea un PIN (solo administradores)
   */
  static async unblockPin(quotationId: string, unblockedBy: string, reason: string): Promise<void> {
    try {
      const pinRecord = await prisma.quotationPin.findFirst({
        where: { quotationId },
        orderBy: { createdAt: "desc" },
      });

      if (!pinRecord) {
        throw new Error("No hay PIN para desbloquear");
      }

      await prisma.quotationPin.update({
        where: { id: pinRecord.id },
        data: {
          isBlocked: false,
          blockedUntil: null,
          attempts: 0,
        },
      });

      logger.info({ quotationId, unblockedBy, reason }, "PIN desbloqueado exitosamente");
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error), quotationId },
        "Error desbloqueando PIN"
      );
      throw error;
    }
  }
}
