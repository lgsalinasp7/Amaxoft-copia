/**
 * Servicio de Membresías
 *
 * Contiene la lógica de negocio principal para membresías.
 */

import { logger } from "@/lib/logger";
import { membershipRepository } from "../repository";
import type {
  Membership,
  MembershipHistoryWithRelations,
  AcquireMembershipDTO,
  AcquireMembershipResult,
} from "../types";

export class MembershipService {
  // ==========================================================================
  // Consultas de Membresías
  // ==========================================================================

  /**
   * Obtiene todas las membresías activas
   */
  async getMemberships(includeInactive = false): Promise<Membership[]> {
    return membershipRepository.findAll(includeInactive);
  }

  /**
   * Obtiene una membresía por ID
   */
  async getMembershipById(id: string): Promise<Membership | null> {
    return membershipRepository.findActiveById(id);
  }

  // ==========================================================================
  // Adquisición de Membresías
  // ==========================================================================

  /**
   * Adquiere membresía (primera vez) o cambia membresía
   */
  async acquireMembership(data: AcquireMembershipDTO): Promise<AcquireMembershipResult> {
    try {
      // 1. Validar que el usuario existe
      const user = await membershipRepository.findUserWithMembershipHistory(data.userId);

      if (!user) {
        return { success: false, error: "Usuario no encontrado" };
      }

      if (!user.isActive) {
        return { success: false, error: "Usuario inactivo" };
      }

      // 2. Validar que la membresía existe
      const membership = await this.getMembershipById(data.membershipId);

      if (!membership) {
        return { success: false, error: "Membresía no encontrada o inactiva" };
      }

      // 3. Determinar si es primera adquisición o cambio
      const hasCurrentMembership = user.currentMembershipId !== null;
      const activeMembership = user.membershipHistories.find((h) => h.status === "ACTIVE");

      // 4. Si es cambio de membresía, validar autorización
      if (hasCurrentMembership && activeMembership) {
        const isUpgrade =
          parseFloat(membership.price.toString()) >
          parseFloat(activeMembership.membership.price.toString());

        if (isUpgrade && !data.authorizedBy) {
          return {
            success: false,
            error:
              "Cambio a categoría superior requiere autorización de Administrador Nivel 1 o Dirección General",
          };
        }

        // Cerrar la membresía actual
        await membershipRepository.updateHistory(activeMembership.id, {
          endDate: new Date(),
          status: "EXPIRED",
        });
      }

      // 5. Crear nueva entrada en MembershipHistory
      const membershipHistory = await membershipRepository.createHistory({
        userId: data.userId,
        membershipId: data.membershipId,
        startDate: new Date(),
        price: Number(membership.price),
        status: "ACTIVE",
        changeReason: data.changeReason,
        authorizedBy: data.authorizedBy,
        authorizedAt: data.authorizedBy ? new Date() : null,
      });

      // 6. Actualizar currentMembershipId del usuario
      await membershipRepository.updateUserCurrentMembership(data.userId, data.membershipId);

      // 7. Registrar en audit log
      await membershipRepository.createAuditLog({
        userId: data.userId,
        action: hasCurrentMembership ? "UPDATE" : "CREATE",
        entityType: "MembershipHistory",
        entityId: membershipHistory.id,
        oldValue: activeMembership
          ? {
              membershipId: activeMembership.membershipId,
              membershipName: activeMembership.membership.name,
              price: activeMembership.price.toString(),
            }
          : undefined,
        newValue: {
          membershipId: membership.id,
          membershipName: membership.name,
          price: membership.price.toString(),
        },
      });

      return {
        success: true,
        membershipHistory,
      };
    } catch (error) {
      logger.error(
        {
          error: error instanceof Error ? error.message : String(error),
          userId: data.userId,
          membershipId: data.membershipId,
        },
        "Error en acquireMembership"
      );
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al adquirir membresía",
      };
    }
  }

  // ==========================================================================
  // Consultas de Historial
  // ==========================================================================

  /**
   * Obtiene historial de membresías de un usuario
   */
  async getUserMembershipHistory(userId: string): Promise<MembershipHistoryWithRelations[]> {
    return membershipRepository.getUserMembershipHistory(userId);
  }

  /**
   * Verifica si un usuario tiene membresía activa
   */
  async hasActiveMembership(userId: string): Promise<boolean> {
    const hasCurrentMembership = await membershipRepository.userHasCurrentMembership(userId);

    if (!hasCurrentMembership) {
      return false;
    }

    const activeMembership = await membershipRepository.getUserActiveMembership(userId);
    return activeMembership !== null;
  }

  /**
   * Obtiene membresía activa de un usuario
   */
  async getUserActiveMembership(userId: string): Promise<MembershipHistoryWithRelations | null> {
    return membershipRepository.getUserActiveMembership(userId);
  }
}

// Instancia singleton
export const membershipService = new MembershipService();
