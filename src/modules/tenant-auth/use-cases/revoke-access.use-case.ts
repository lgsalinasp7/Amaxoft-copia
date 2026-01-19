/**
 * Use Case: Revocar Acceso
 *
 * Orquesta el proceso de revocar el acceso de un usuario a un tenant:
 * 1. Validar permisos del solicitante
 * 2. Revocar acceso en TenantUserAccess
 * 3. Desactivar UsuarioTenant
 * 4. Invalidar sesiones activas
 * 5. Invalidar cache de acceso
 */

import { logger } from "@/infrastructure/logging";
import { tenantAccessRepository } from "../repository";
import {
  tenantSessionService,
  accessValidationService,
  userSyncService,
} from "../services";

export interface RevokeAccessInput {
  /** Usuario que revoca el acceso */
  revokedBy: string;
  /** Usuario cuyo acceso se revoca */
  targetUserId: string;
  /** Tenant del cual se revoca */
  tenantId: string;
  /** Slug del tenant (para sincronización) */
  tenantSlug: string;
  /** Razón de la revocación (para auditoría) */
  reason?: string;
  /** Si el usuario que revoca es admin de la plataforma Amaxoft (bypass de verificación de acceso al tenant) */
  isPlatformAdmin?: boolean;
}

export interface RevokeAccessOutput {
  success: boolean;
  error?: string;
}

export class RevokeAccessUseCase {
  /**
   * Ejecuta el caso de uso
   */
  async execute(input: RevokeAccessInput): Promise<RevokeAccessOutput> {
    const { revokedBy, targetUserId, tenantId, tenantSlug, reason, isPlatformAdmin = false } = input;

    try {
      logger.debug(
        { revokedBy, targetUserId, tenantId },
        "RevokeAccessUseCase: Starting"
      );

      // 1. Validar entrada
      const validationError = this.validateInput(input);
      if (validationError) {
        return { success: false, error: validationError };
      }

      // 2. Verificar que quien revoca tiene permisos
      // Los admins de plataforma tienen permisos completos sobre todos los tenants
      if (!isPlatformAdmin) {
        const revokerAccess = await tenantAccessRepository.findActiveAccess(
          revokedBy,
          tenantId
        );

        if (!revokerAccess) {
          return {
            success: false,
            error: "No tienes acceso a este tenant",
          };
        }

        // Solo roles administrativos pueden revocar accesos
        const adminRoles = ["ADM1", "ADM2", "CEO1", "PROPIETARIO"];
        if (!adminRoles.includes(revokerAccess.rolTenant)) {
          return {
            success: false,
            error: "No tienes permisos para revocar accesos",
          };
        }

        // 3. No se puede revocar a sí mismo
        if (revokedBy === targetUserId) {
          return {
            success: false,
            error: "No puedes revocar tu propio acceso",
          };
        }

        // 4. Verificar que el target tiene acceso
        const targetAccess = await tenantAccessRepository.findByUserAndTenant(
          targetUserId,
          tenantId
        );

        if (!targetAccess) {
          return {
            success: false,
            error: "El usuario no tiene acceso a este tenant",
          };
        }

        if (!targetAccess.isActive) {
          return {
            success: false,
            error: "El acceso ya estaba revocado",
          };
        }

        // 5. No se puede revocar a un propietario si no eres propietario
        if (
          targetAccess.rolTenant === "PROPIETARIO" &&
          revokerAccess.rolTenant !== "PROPIETARIO"
        ) {
          return {
            success: false,
            error: "Solo el propietario puede revocar a otro propietario",
          };
        }
      } else {
        // Para admins de plataforma, solo verificar que el target tiene acceso activo
        const targetAccess = await tenantAccessRepository.findByUserAndTenant(
          targetUserId,
          tenantId
        );

        if (!targetAccess) {
          return {
            success: false,
            error: "El usuario no tiene acceso a este tenant",
          };
        }

        if (!targetAccess.isActive) {
          return {
            success: false,
            error: "El acceso ya estaba revocado",
          };
        }
      }

      // 6. Revocar acceso
      await tenantAccessRepository.revokeAccess(
        targetUserId,
        tenantId,
        revokedBy
      );

      // 7. Desactivar UsuarioTenant
      await userSyncService.deactivateUser(targetUserId, tenantSlug);

      // 8. Revocar refresh tokens del usuario para este tenant
      await tenantSessionService.revokeRefreshTokenFamily(targetUserId, tenantId);

      // 9. Invalidar cache de acceso
      accessValidationService.invalidateCache(targetUserId, tenantId);

      logger.info(
        {
          revokedBy,
          targetUserId,
          tenantId,
          tenantSlug,
          reason,
        },
        "RevokeAccessUseCase: Access revoked successfully"
      );

      return { success: true };
    } catch (error) {
      logger.error(
        { error, ...input },
        "RevokeAccessUseCase: Unexpected error"
      );

      return {
        success: false,
        error: error instanceof Error
          ? error.message
          : "Error al revocar acceso",
      };
    }
  }

  /**
   * Valida los datos de entrada
   */
  private validateInput(input: RevokeAccessInput): string | null {
    if (!input.revokedBy) {
      return "Se requiere identificar quién revoca el acceso";
    }

    if (!input.targetUserId) {
      return "Se requiere el ID del usuario a revocar";
    }

    if (!input.tenantId) {
      return "Se requiere el ID del tenant";
    }

    if (!input.tenantSlug) {
      return "Se requiere el slug del tenant";
    }

    return null;
  }
}

// Instancia singleton
export const revokeAccessUseCase = new RevokeAccessUseCase();
