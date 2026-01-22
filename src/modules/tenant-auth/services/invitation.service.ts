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
import { EmailService } from "@/services/emailService";
import type {
  CreateInvitationDTO,
  InvitationWithRelations,
  InvitationCheckResult,
  AcceptInvitationResult,
  InvitationFilters,
} from "../types";

const INVITATION_EXPIRATION_DAYS = 7;
// Usar NEXTAUTH_URL primero (estándar en producción), luego NEXT_PUBLIC_APP_URL
const BASE_URL =
  process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export class InvitationService {
  /**
   * Crea una nueva invitación para un usuario
   * Opcionalmente puede crear el usuario si no existe
   */
  async createInvitation(
    data: Omit<CreateInvitationDTO, "token" | "expiresAt"> & {
      createNewUser?: boolean;
      userName?: string;
      tempPassword?: string;
    }
  ): Promise<{
    success: boolean;
    invitation?: InvitationWithRelations;
    error?: string;
    userCreated?: boolean;
  }> {
    const email = data.email.toLowerCase().trim();
    let userCreated = false;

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
    let existingUser = await prismaMain.user.findUnique({
      where: { email },
      select: { id: true },
    });

    // Si no existe y se pide crear, crear el usuario
    if (!existingUser && data.createNewUser) {
      if (!data.userName || !data.tempPassword) {
        return {
          success: false,
          error: "Para crear un usuario nuevo, se requiere nombre y contraseña",
        };
      }

      if (data.tempPassword.length < 6) {
        return {
          success: false,
          error: "La contraseña debe tener al menos 6 caracteres",
        };
      }

      try {
        // Hash de la contraseña
        const bcrypt = await import("bcryptjs");
        const hashedPassword = await bcrypt.hash(data.tempPassword, 12);

        // Generar customId
        const seq = await prismaMain.userIdSequence.findUnique({
          where: { rolePrefix: "USST" },
        });
        const newNumber = seq ? seq.lastNumber + 1 : 1;
        await prismaMain.userIdSequence.upsert({
          where: { rolePrefix: "USST" },
          update: { lastNumber: newNumber },
          create: { rolePrefix: "USST", lastNumber: newNumber },
        });
        const customId = `USST-${newNumber.toString().padStart(6, "0")}`;

        // Crear usuario
        existingUser = await prismaMain.user.create({
          data: {
            email,
            name: data.userName,
            password: hashedPassword,
            role: "USST", // Rol básico de usuario
            customId,
            emailVerified: new Date(), // Marcar como verificado porque el admin lo está creando
            isActive: true,
          },
          select: { id: true },
        });

        userCreated = true;

        logger.info({ email, userName: data.userName }, "New user created for invitation");

        // Enviar credenciales por email
        await this.sendCredentialsEmail(email, data.userName, data.tempPassword, tenant.name);
      } catch (error) {
        logger.error({ error, email }, "Error creating user for invitation");
        return {
          success: false,
          error: "Error al crear el usuario",
        };
      }
    }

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
      tenantId: data.tenantId,
      email,
      rolTenant: data.rolTenant,
      appRoleId: data.appRoleId,
      invitedById: data.invitedById,
      token,
      expiresAt,
    });

    // Enviar email de invitación
    await this.sendInvitationEmail(invitation);

    logger.info(
      { tenantId: data.tenantId, email, invitedById: data.invitedById, userCreated },
      "Invitation created"
    );

    return { success: true, invitation, userCreated };
  }

  /**
   * Envía credenciales por email a un usuario recién creado
   */
  private async sendCredentialsEmail(
    email: string,
    userName: string,
    tempPassword: string,
    tenantName: string
  ): Promise<void> {
    try {
      await EmailService.sendTenantUserCredentials({
        email,
        name: userName,
        tempPassword,
        loginUrl: `${BASE_URL}/login`,
        tenantName,
      });

      logger.info({ email, tenantName }, "Credentials email sent successfully");
    } catch (error) {
      logger.error({ error, email }, "Error sending credentials email");
      // No lanzar error para no bloquear la creación de la invitación
    }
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
   * Elimina físicamente una invitación (solo REVOKED o EXPIRED)
   */
  async deleteInvitation(
    invitationId: string,
    deletedById: string
  ): Promise<{ success: boolean; error?: string }> {
    const invitation = await invitationRepository.findById(invitationId);

    if (!invitation) {
      return { success: false, error: "Invitación no encontrada" };
    }

    // Solo permitir eliminar invitaciones REVOKED o EXPIRED
    if (invitation.status === "PENDING") {
      return {
        success: false,
        error: "No se puede eliminar una invitación pendiente. Debe cancelarla primero.",
      };
    }

    if (invitation.status === "ACCEPTED") {
      return {
        success: false,
        error: "No se puede eliminar una invitación aceptada. Se mantiene en el historial.",
      };
    }

    if (invitation.status !== "REVOKED" && invitation.status !== "EXPIRED") {
      return {
        success: false,
        error: "Solo se pueden eliminar invitaciones canceladas o expiradas",
      };
    }

    await invitationRepository.delete(invitationId);

    logger.info({ invitationId, deletedById, status: invitation.status }, "Invitation deleted");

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

    try {
      // Obtener información del usuario que invitó
      const inviterName =
        invitation.invitedBy?.name || invitation.invitedBy?.email || "Un administrador";

      // Enviar email de invitación usando EmailService
      const emailSent = await EmailService.sendTenantInvitation({
        email: invitation.email,
        tenantName: invitation.tenant.name,
        inviterName: inviterName,
        inviteUrl: inviteUrl,
        expiresAt: invitation.expiresAt,
        rolTenant: invitation.rolTenant,
      });

      if (emailSent) {
        logger.info(
          {
            email: invitation.email,
            tenantName: invitation.tenant.name,
            tenantId: invitation.tenantId,
            inviteUrl,
          },
          "Invitation email sent successfully"
        );
      } else {
        logger.error(
          {
            email: invitation.email,
            tenantName: invitation.tenant.name,
            tenantId: invitation.tenantId,
          },
          "Failed to send invitation email - EmailService returned false"
        );
      }
    } catch (error) {
      logger.error(
        {
          email: invitation.email,
          tenantName: invitation.tenant.name,
          tenantId: invitation.tenantId,
          error: error instanceof Error ? error.message : String(error),
        },
        "Error sending invitation email"
      );
      // No lanzamos el error para no interrumpir el flujo de creación de invitación
      // El correo puede reenviarse después
    }
  }
}

// Instancia singleton
export const invitationService = new InvitationService();
