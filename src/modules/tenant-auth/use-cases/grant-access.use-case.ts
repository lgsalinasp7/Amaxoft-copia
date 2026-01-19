/**
 * Use Case: Otorgar Acceso Directo
 *
 * Orquesta el proceso de otorgar acceso directo a un usuario existente:
 * 1. Validar permisos del solicitante
 * 2. Verificar límites del tenant
 * 3. Crear o reactivar acceso
 * 4. Sincronizar UsuarioTenant
 *
 * Nota: Este use case es diferente de las invitaciones.
 * Se usa cuando un admin quiere agregar a un usuario que ya existe en el sistema.
 */

import { logger } from "@/infrastructure/logging";
import { prismaMain } from "@/infrastructure/database/prisma-main";
import { tenantAccessRepository } from "../repository";
import { accessValidationService, userSyncService } from "../services";

export interface GrantAccessInput {
  /** Usuario que otorga el acceso */
  grantedBy: string;
  /** Usuario al que se le otorga acceso */
  targetUserId: string;
  /** Tenant al cual se otorga acceso */
  tenantId: string;
  /** Slug del tenant (para sincronización) */
  tenantSlug: string;
  /** Rol a asignar */
  rolTenant: string;
  /** Si debe cambiar contraseña al primer acceso */
  mustChangePassword?: boolean;
  /** Si el usuario que otorga es admin de la plataforma Amaxoft (bypass de verificación de acceso al tenant) */
  isPlatformAdmin?: boolean;
}

export interface GrantAccessOutput {
  success: boolean;
  wasReactivated?: boolean;
  error?: string;
}

export class GrantAccessUseCase {
  /**
   * Ejecuta el caso de uso
   */
  async execute(input: GrantAccessInput): Promise<GrantAccessOutput> {
    const {
      grantedBy,
      targetUserId,
      tenantId,
      tenantSlug,
      rolTenant,
      mustChangePassword = true,
      isPlatformAdmin = false,
    } = input;

    try {
      logger.debug(
        { grantedBy, targetUserId, tenantId, rolTenant },
        "GrantAccessUseCase: Starting"
      );

      // 1. Validar entrada
      const validationError = this.validateInput(input);
      if (validationError) {
        return { success: false, error: validationError };
      }

      // 2. Verificar que el usuario target existe
      const targetUser = await prismaMain.user.findUnique({
        where: { id: targetUserId },
        select: { id: true, email: true },
      });

      if (!targetUser) {
        return { success: false, error: "Usuario no encontrado" };
      }

      // 3. Verificar que el tenant existe y está activo
      const tenant = await prismaMain.tenant.findUnique({
        where: { id: tenantId },
        select: { id: true, status: true, maxUsers: true },
      });

      if (!tenant) {
        return { success: false, error: "Tenant no encontrado" };
      }

      if (tenant.status !== "ACTIVE") {
        return { success: false, error: "El tenant no está activo" };
      }

      // 4. Verificar permisos de quien otorga
      // Los admins de plataforma tienen permisos completos sobre todos los tenants
      if (!isPlatformAdmin) {
        const granterAccess = await tenantAccessRepository.findActiveAccess(
          grantedBy,
          tenantId
        );

        if (!granterAccess) {
          return {
            success: false,
            error: "No tienes acceso a este tenant",
          };
        }

        // Solo roles administrativos pueden otorgar accesos
        const adminRoles = ["ADM1", "ADM2", "CEO1", "PROPIETARIO"];
        if (!adminRoles.includes(granterAccess.rolTenant)) {
          return {
            success: false,
            error: "No tienes permisos para otorgar accesos",
          };
        }

        // No puede otorgar un rol superior al propio
        const roleHierarchy = ["COLABORADOR", "SUPERVISOR", "ADM1", "ADM2", "CEO1", "PROPIETARIO"];
        const granterLevel = roleHierarchy.indexOf(granterAccess.rolTenant);
        const targetLevel = roleHierarchy.indexOf(rolTenant);

        if (targetLevel > granterLevel && granterAccess.rolTenant !== "PROPIETARIO") {
          return {
            success: false,
            error: "No puedes asignar un rol superior al tuyo",
          };
        }
      }

      // 5. Verificar si ya tiene acceso
      const existingAccess = await tenantAccessRepository.findByUserAndTenant(
        targetUserId,
        tenantId
      );

      let wasReactivated = false;

      if (existingAccess) {
        if (existingAccess.isActive) {
          return {
            success: false,
            error: "El usuario ya tiene acceso activo a este tenant",
          };
        }

        // Reactivar acceso existente
        await tenantAccessRepository.reactivateAccess(targetUserId, tenantId);
        await tenantAccessRepository.update(targetUserId, tenantId, {
          rolTenant,
          mustChangePassword,
        });
        wasReactivated = true;
      } else {
        // 6. Verificar límite de usuarios
        const currentUsers = await tenantAccessRepository.countActiveUsers(tenantId);

        if (currentUsers >= tenant.maxUsers) {
          return {
            success: false,
            error: `El tenant ha alcanzado el límite de ${tenant.maxUsers} usuarios`,
          };
        }

        // 7. Crear nuevo acceso
        await tenantAccessRepository.create({
          userId: targetUserId,
          tenantId,
          rolTenant,
          mustChangePassword,
          invitedBy: grantedBy,
        });
      }

      // 8. Sincronizar UsuarioTenant
      if (wasReactivated) {
        await userSyncService.reactivateUser(targetUserId, tenantSlug);
      } else {
        await userSyncService.syncUserToTenant(targetUserId, tenantSlug);
      }

      // 9. Invalidar cache
      accessValidationService.invalidateCache(targetUserId, tenantId);

      logger.info(
        {
          grantedBy,
          targetUserId,
          tenantId,
          rolTenant,
          wasReactivated,
        },
        "GrantAccessUseCase: Access granted successfully"
      );

      return { success: true, wasReactivated };
    } catch (error) {
      logger.error(
        { error, ...input },
        "GrantAccessUseCase: Unexpected error"
      );

      return {
        success: false,
        error: error instanceof Error
          ? error.message
          : "Error al otorgar acceso",
      };
    }
  }

  /**
   * Valida los datos de entrada
   */
  private validateInput(input: GrantAccessInput): string | null {
    if (!input.grantedBy) {
      return "Se requiere identificar quién otorga el acceso";
    }

    if (!input.targetUserId) {
      return "Se requiere el ID del usuario";
    }

    if (!input.tenantId) {
      return "Se requiere el ID del tenant";
    }

    if (!input.tenantSlug) {
      return "Se requiere el slug del tenant";
    }

    if (!input.rolTenant) {
      return "Se requiere el rol a asignar";
    }

    const validRoles = ["COLABORADOR", "SUPERVISOR", "ADM1", "ADM2", "CEO1", "PROPIETARIO"];
    if (!validRoles.includes(input.rolTenant)) {
      return `Rol inválido. Debe ser uno de: ${validRoles.join(", ")}`;
    }

    return null;
  }
}

// Instancia singleton
export const grantAccessUseCase = new GrantAccessUseCase();
