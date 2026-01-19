/**
 * Use Case: Aceptar Invitación
 *
 * Orquesta el proceso cuando un usuario acepta una invitación:
 * 1. Validar token de invitación
 * 2. Verificar o crear usuario
 * 3. Crear acceso al tenant
 * 4. Crear sesión inicial
 */

import { logger } from "@/infrastructure/logging";
import { prismaMain } from "@/infrastructure/database/prisma-main";
import { invitationService, tenantSessionService, userSyncService } from "../services";
import { tenantAccessRepository } from "../repository";

export interface AcceptInvitationInput {
  token: string;
  userId?: string; // Si el usuario ya está autenticado
  // Si el usuario es nuevo, necesita estos datos
  newUserData?: {
    name: string;
    password: string;
  };
}

export interface AcceptInvitationOutput {
  success: boolean;
  accessToken?: string;
  refreshToken?: string;
  tenantSlug?: string;
  tenantName?: string;
  requiresRegistration?: boolean;
  email?: string;
  error?: string;
}

export class AcceptInvitationUseCase {
  /**
   * Ejecuta el caso de uso
   */
  async execute(input: AcceptInvitationInput): Promise<AcceptInvitationOutput> {
    const { token, userId, newUserData } = input;

    try {
      logger.debug({ hasToken: !!token, hasUserId: !!userId }, "AcceptInvitationUseCase: Starting");

      // 1. Validar token
      if (!token) {
        return { success: false, error: "Token de invitación requerido" };
      }

      // 2. Obtener y validar invitación
      const validation = await invitationService.validateInvitation(token);

      if (!validation.valid || !validation.invitation) {
        return {
          success: false,
          error: validation.reason || "Invitación inválida",
        };
      }

      const invitation = validation.invitation;

      // 3. Verificar si el usuario existe
      const existingUser = await prismaMain.user.findUnique({
        where: { email: invitation.email.toLowerCase() },
        select: { id: true, email: true, name: true },
      });

      // 4. Si no hay userId y no existe el usuario, requiere registro
      if (!userId && !existingUser) {
        if (!newUserData) {
          return {
            success: false,
            requiresRegistration: true,
            email: invitation.email,
            tenantName: invitation.tenant.name,
            error: "Debes completar tu registro para aceptar la invitación",
          };
        }

        // Crear usuario nuevo
        // TODO: Integrar con el servicio de usuarios existente
        return {
          success: false,
          requiresRegistration: true,
          email: invitation.email,
          error: "Registro de nuevos usuarios no implementado aún",
        };
      }

      // 5. Determinar el userId a usar
      const targetUserId = userId || existingUser?.id;

      if (!targetUserId) {
        return { success: false, error: "No se pudo identificar al usuario" };
      }

      // 6. Verificar que el email coincide
      const user = await prismaMain.user.findUnique({
        where: { id: targetUserId },
        select: { email: true },
      });

      if (!user || user.email.toLowerCase() !== invitation.email.toLowerCase()) {
        return {
          success: false,
          error: "El email de tu cuenta no coincide con la invitación",
        };
      }

      // 7. Aceptar la invitación (crea el acceso)
      const acceptResult = await invitationService.acceptInvitation(
        token,
        targetUserId
      );

      if (!acceptResult.success) {
        return {
          success: false,
          error: acceptResult.error,
        };
      }

      // 8. Sincronizar UsuarioTenant
      await userSyncService.syncUserToTenant(
        targetUserId,
        invitation.tenant.slug
      );

      // 9. Crear sesión de tenant
      const sessionResult = await tenantSessionService.createSession({
        userId: targetUserId,
        tenantId: invitation.tenantId,
      });

      if (!sessionResult.success || !sessionResult.token) {
        // El acceso fue creado, pero falló la sesión
        // Esto no es crítico, el usuario puede volver a intentar entrar
        logger.warn(
          { userId: targetUserId, tenantId: invitation.tenantId },
          "AcceptInvitationUseCase: Session creation failed after accept"
        );

        return {
          success: true,
          tenantSlug: invitation.tenant.slug,
          tenantName: invitation.tenant.name,
          error: "Invitación aceptada. Por favor, ingresa al tenant nuevamente.",
        };
      }

      // 10. Generar refresh token
      const refreshToken = await tenantSessionService.generateRefreshToken(
        targetUserId,
        invitation.tenantId
      );

      logger.info(
        {
          userId: targetUserId,
          tenantId: invitation.tenantId,
          tenantSlug: invitation.tenant.slug,
        },
        "AcceptInvitationUseCase: Success"
      );

      return {
        success: true,
        accessToken: sessionResult.token,
        refreshToken,
        tenantSlug: invitation.tenant.slug,
        tenantName: invitation.tenant.name,
      };
    } catch (error) {
      logger.error({ error, token }, "AcceptInvitationUseCase: Unexpected error");

      return {
        success: false,
        error: error instanceof Error
          ? error.message
          : "Error al aceptar la invitación",
      };
    }
  }
}

// Instancia singleton
export const acceptInvitationUseCase = new AcceptInvitationUseCase();
