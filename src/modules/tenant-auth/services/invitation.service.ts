/**
 * Servicio de Invitaciones
 *
 * Gestiona el flujo completo de invitaciones de usuarios a tenants:
 * - Creación de invitaciones
 * - Envío de emails
 * - Validación y aceptación
 * - Reenvío y cancelación
 */

import crypto from "crypto";
import { logger } from "@/infrastructure/logging";
import { prismaMain } from "@/infrastructure/database/prisma-main";
import { invitationRepository, tenantAccessRepository } from "../repository";
import type {
  CreateInvitationDTO,
  InvitationWithRelations,
  InvitationCheckResult,
  AcceptInvitationResult,
  InvitationFilters,
} from "../types";

const INVITATION_EXPIRATION_DAYS = 7;
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export class InvitationService {
  /**
   * Crea una nueva invitación para un usuario
   */
  async createInvitation(
    data: Omit<CreateInvitationDTO, "token" | "expiresAt">
  ): Promise<{ success: boolean; invitation?: InvitationWithRelations; error?: string }> {
    const email = data.email.toLowerCase().trim();

    // Verificar que el tenant existe y está activo
    const tenant = await prismaMain.tenant.findUnique({
      where: { id: data.tenantId },
      select: { id: true, name: true, status: true, maxUsers: true },
    });

    if (!tenant) {
      return { success: false, error: "Tenant no encontrado" };
    }

    if (tenant.status !== "ACTIVE") {
      return { success: false, error: "El tenant no está activo" };
    }

    // Verificar límite de usuarios del tenant
    const currentUsers = await tenantAccessRepository.countActiveUsers(data.tenantId);
    const pendingInvites = await invitationRepository.countPending(data.tenantId);

    if (currentUsers + pendingInvites >= tenant.maxUsers) {
      return {
        success: false,
        error: `El tenant ha alcanzado el límite de ${tenant.maxUsers} usuarios`,
      };
    }

    // Verificar si ya existe el usuario
    const existingUser = await prismaMain.user.findUnique({
      where: { email },
      select: { id: true },
    });

    // Si existe, verificar si ya tiene acceso
    if (existingUser) {
      const existingAccess = await tenantAccessRepository.findByUserAndTenant(
        existingUser.id,
        data.tenantId
      );

      if (existingAccess?.isActive) {
        return {
          success: false,
          error: "El usuario ya tiene acceso a este tenant",
        };
      }
    }

    // Verificar si ya hay invitación pendiente
    const existingInvitation = await invitationRepository.existsPendingInvitation(
      email,
      data.tenantId
    );

    if (existingInvitation) {
      return {
        success: false,
        error: "Ya existe una invitación pendiente para este email",
      };
    }

    // Generar token y fecha de expiración
    const token = this.generateInvitationToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + INVITATION_EXPIRATION_DAYS);

    // Crear invitación
    const invitation = await invitationRepository.create({
      ...data,
      email,
      token,
      expiresAt,
    });

    // TODO: Enviar email de invitación
    await this.sendInvitationEmail(invitation);

    logger.info(
      { tenantId: data.tenantId, email, invitedById: data.invitedById },
      "Invitation created"
    );

    return { success: true, invitation };
  }

  /**
   * Valida un token de invitación
   */
  async validateInvitation(token: string): Promise<InvitationCheckResult> {
    const invitation = await invitationRepository.findByToken(token);

    if (!invitation) {
      return { valid: false, reason: "Invitación no encontrada" };
    }

    if (invitation.status !== "PENDING") {
      return {
        valid: false,
        reason: `La invitación ya fue ${invitation.status.toLowerCase()}`,
      };
    }

    if (new Date() > invitation.expiresAt) {
      // Marcar como expirada
      await invitationRepository.update(invitation.id, { status: "EXPIRED" });
      return { valid: false, reason: "La invitación ha expirado" };
    }

    if (invitation.tenant.status !== "ACTIVE") {
      return { valid: false, reason: "El tenant no está disponible" };
    }

    return {
      valid: true,
      invitation,
    };
  }

  /**
   * Acepta una invitación
   * Si el usuario no existe, debe registrarse primero
   */
  async acceptInvitation(token: string, userId: string): Promise<AcceptInvitationResult> {
    // Validar invitación
    const validation = await this.validateInvitation(token);

    if (!validation.valid || !validation.invitation) {
      return {
        success: false,
        error: validation.reason || "Invitación inválida",
      };
    }

    const invitation = validation.invitation;

    // Verificar que el email coincide
    const user = await prismaMain.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });

    if (!user) {
      return { success: false, error: "Usuario no encontrado" };
    }

    if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
      return {
        success: false,
        error: "El email no coincide con la invitación",
      };
    }

    // Verificar si ya tiene acceso (reactivar si estaba revocado)
    const existingAccess = await tenantAccessRepository.findByUserAndTenant(
      userId,
      invitation.tenantId
    );

    if (existingAccess) {
      if (existingAccess.isActive) {
        return { success: false, error: "Ya tienes acceso a este tenant" };
      }

      // Reactivar acceso
      await tenantAccessRepository.reactivateAccess(userId, invitation.tenantId);
      await tenantAccessRepository.update(userId, invitation.tenantId, {
        rolTenant: invitation.rolTenant,
        appRoleId: invitation.appRoleId || null, // Nuevo: rol dinámico
        mustChangePassword: true,
      });
    } else {
      // Crear nuevo acceso
      await tenantAccessRepository.create({
        userId,
        tenantId: invitation.tenantId,
        rolTenant: invitation.rolTenant,
        appRoleId: invitation.appRoleId || null, // Nuevo: rol dinámico
        invitedBy: invitation.invitedById,
        mustChangePassword: true,
      });
    }

    // Marcar invitación como aceptada
    await invitationRepository.markAccepted(invitation.id, userId);

    logger.info(
      { invitationId: invitation.id, userId, tenantId: invitation.tenantId },
      "Invitation accepted"
    );

    return {
      success: true,
      tenantSlug: invitation.tenant.slug,
      tenantName: invitation.tenant.name,
      rolTenant: invitation.rolTenant,
    };
  }

  /**
   * Rechaza una invitación
   */
  async rejectInvitation(token: string): Promise<{ success: boolean; error?: string }> {
    const validation = await this.validateInvitation(token);

    if (!validation.valid || !validation.invitation) {
      return { success: false, error: validation.reason };
    }

    await invitationRepository.revoke(validation.invitation.id);

    logger.info({ invitationId: validation.invitation.id }, "Invitation rejected (revoked)");

    return { success: true };
  }

  /**
   * Cancela una invitación (por el invitador)
   */
  async cancelInvitation(
    invitationId: string,
    cancelledById: string
  ): Promise<{ success: boolean; error?: string }> {
    const invitation = await invitationRepository.findById(invitationId);

    if (!invitation) {
      return { success: false, error: "Invitación no encontrada" };
    }

    if (invitation.status !== "PENDING") {
      return { success: false, error: "La invitación ya no está pendiente" };
    }

    // Verificar permisos (solo el invitador o admin del tenant puede cancelar)
    // TODO: Agregar verificación de permisos más completa

    await invitationRepository.revoke(invitationId);

    logger.info({ invitationId, cancelledById }, "Invitation cancelled (revoked)");

    return { success: true };
  }

  /**
   * Reenvía una invitación
   */
  async resendInvitation(
    invitationId: string,
    resentById: string
  ): Promise<{ success: boolean; invitation?: InvitationWithRelations; error?: string }> {
    const invitation = await invitationRepository.findById(invitationId);

    if (!invitation) {
      return { success: false, error: "Invitación no encontrada" };
    }

    if (invitation.status !== "PENDING" && invitation.status !== "EXPIRED") {
      return {
        success: false,
        error: `No se puede reenviar una invitación ${invitation.status.toLowerCase()}`,
      };
    }

    // Generar nuevo token y extender expiración
    const newToken = this.generateInvitationToken();
    const newExpiresAt = new Date();
    newExpiresAt.setDate(newExpiresAt.getDate() + INVITATION_EXPIRATION_DAYS);

    const updatedInvitation = await invitationRepository.resend(
      invitationId,
      newToken,
      newExpiresAt
    );

    // Reenviar email
    await this.sendInvitationEmail(updatedInvitation);

    logger.info({ invitationId, resentById }, "Invitation resent");

    return { success: true, invitation: updatedInvitation };
  }

  /**
   * Obtiene invitaciones pendientes para un email (después de login)
   */
  async getPendingInvitationsForUser(email: string): Promise<InvitationWithRelations[]> {
    return invitationRepository.findPendingByEmail(email);
  }

  /**
   * Lista invitaciones de un tenant
   */
  async listTenantInvitations(tenantId: string, filters: InvitationFilters = {}) {
    return invitationRepository.findByTenant(tenantId, filters);
  }

  // ============================================
  // MÉTODOS PRIVADOS
  // ============================================

  private generateInvitationToken(): string {
    return crypto.randomBytes(32).toString("hex");
  }

  private async sendInvitationEmail(invitation: InvitationWithRelations): Promise<void> {
    const inviteUrl = `${BASE_URL}/invitations/accept?token=${invitation.token}`;

    // TODO: Integrar con el sistema de emails del proyecto
    logger.info(
      {
        email: invitation.email,
        tenantName: invitation.tenant.name,
        inviteUrl,
      },
      "Invitation email would be sent"
    );

    // Ejemplo de integración con emailQueue:
    // await emailQueue.add("tenant-invitation", {
    //   to: invitation.email,
    //   tenantName: invitation.tenant.name,
    //   inviterName: invitation.invitedBy?.name || "Un administrador",
    //   rolTenant: invitation.rolTenant,
    //   inviteUrl,
    //   expiresAt: invitation.expiresAt,
    // });
  }
}

// Instancia singleton
export const invitationService = new InvitationService();
