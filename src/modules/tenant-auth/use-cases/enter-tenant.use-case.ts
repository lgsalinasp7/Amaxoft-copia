/**
 * Use Case: Entrar a Tenant
 *
 * Orquesta el proceso completo cuando un usuario entra a un tenant:
 * 1. Validar acceso del usuario
 * 2. Verificar estado del tenant
 * 3. Sincronizar UsuarioTenant (lazy creation)
 * 4. Crear sesión de tenant
 * 5. Generar refresh token
 */

import { logger } from "@/infrastructure/logging";
import { tenantSessionService, accessValidationService, userSyncService } from "../services";
import type { TenantSessionPayload } from "../types";

export interface EnterTenantInput {
  userId: string;
  tenantSlug: string;
  userAgent?: string;
  ipAddress?: string;
}

export interface EnterTenantOutput {
  success: boolean;
  accessToken?: string;
  refreshToken?: string;
  session?: TenantSessionPayload & {
    mustChangePassword: boolean;
    tenantName: string;
    usuarioTenantId?: string;
  };
  redirectTo?: string;
  error?: string;
}

export class EnterTenantUseCase {
  /**
   * Ejecuta el caso de uso
   */
  async execute(input: EnterTenantInput): Promise<EnterTenantOutput> {
    const { userId, tenantSlug, userAgent, ipAddress } = input;

    try {
      logger.debug({ userId, tenantSlug }, "EnterTenantUseCase: Starting");

      // 1. Validar entrada
      const validationError = this.validateInput(input);
      if (validationError) {
        return { success: false, error: validationError };
      }

      // 2. Validar acceso al tenant
      const accessCheck = await accessValidationService.validateAccessBySlug(
        userId,
        tenantSlug
      );

      if (!accessCheck.hasAccess) {
        logger.warn(
          { userId, tenantSlug, reason: accessCheck.reason },
          "EnterTenantUseCase: Access denied"
        );

        // Si el tenant está suspendido o cancelado, redirigir a página especial
        if (accessCheck.tenantStatus === "SUSPENDED") {
          return {
            success: false,
            error: "Este tenant está temporalmente suspendido",
            redirectTo: `/tenant-suspended?slug=${tenantSlug}`,
          };
        }

        if (accessCheck.tenantStatus === "CANCELLED") {
          return {
            success: false,
            error: "Este tenant ha sido cancelado",
            redirectTo: `/tenant-cancelled?slug=${tenantSlug}`,
          };
        }

        return { success: false, error: accessCheck.reason };
      }

      // 3. Obtener acceso completo para crear la sesión
      const fullAccess = await accessValidationService.getFullAccess(
        userId,
        accessCheck.access!.tenantSlug
      );

      if (!fullAccess) {
        return { success: false, error: "Error obteniendo datos de acceso" };
      }

      // 4. Sincronizar UsuarioTenant (lazy creation)
      const syncResult = await userSyncService.syncUserToTenant(
        userId,
        tenantSlug
      );

      if (!syncResult.success) {
        logger.error(
          { userId, tenantSlug, error: syncResult.error },
          "EnterTenantUseCase: Sync failed"
        );
        // No bloquear el acceso si falla la sincronización
        // pero registrar el error
      }

      // 5. Crear sesión de tenant
      const sessionResult = await tenantSessionService.createSession({
        userId,
        tenantId: fullAccess.tenant.id,
      });

      if (!sessionResult.success || !sessionResult.token) {
        return {
          success: false,
          error: sessionResult.error || "Error creando sesión",
        };
      }

      // 6. Generar refresh token
      const refreshToken = await tenantSessionService.generateRefreshToken(
        userId,
        fullAccess.tenant.id,
        userAgent,
        ipAddress
      );

      // 7. Determinar si debe cambiar contraseña
      if (fullAccess.mustChangePassword) {
        logger.info(
          { userId, tenantSlug },
          "EnterTenantUseCase: User must change password"
        );
      }

      logger.info(
        { userId, tenantSlug, created: syncResult.created },
        "EnterTenantUseCase: Success"
      );

      return {
        success: true,
        accessToken: sessionResult.token,
        refreshToken,
        session: {
          ...sessionResult.session!,
          usuarioTenantId: syncResult.usuarioTenantId,
        },
        redirectTo: fullAccess.mustChangePassword
          ? `/tenant/${tenantSlug}/change-password`
          : `/tenant/${tenantSlug}`,
      };
    } catch (error) {
      logger.error(
        { error, userId, tenantSlug },
        "EnterTenantUseCase: Unexpected error"
      );

      return {
        success: false,
        error: error instanceof Error
          ? error.message
          : "Error al entrar al tenant",
      };
    }
  }

  /**
   * Valida los datos de entrada
   */
  private validateInput(input: EnterTenantInput): string | null {
    if (!input.userId) {
      return "El ID del usuario es requerido";
    }

    if (!input.tenantSlug) {
      return "El slug del tenant es requerido";
    }

    // Validar formato del slug
    if (!/^[a-z0-9-]+$/.test(input.tenantSlug)) {
      return "Slug de tenant inválido";
    }

    return null;
  }
}

// Instancia singleton
export const enterTenantUseCase = new EnterTenantUseCase();
