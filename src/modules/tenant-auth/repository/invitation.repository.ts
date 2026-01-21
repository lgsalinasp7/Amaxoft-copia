/**
 * Repository para TenantInvitation
 *
 * Gestiona las invitaciones de usuarios a tenants.
 * Las invitaciones permiten agregar nuevos usuarios o existentes a un tenant.
 */

import { prismaMain } from "@/infrastructure/database/prisma-main";
import { logger } from "@/infrastructure/logging";
import type {
  CreateInvitationDTO,
  UpdateInvitationDTO,
  InvitationWithRelations,
  InvitationFilters,
} from "../types";

// Include pattern para cargar relaciones necesarias
const invitationInclude = {
  tenant: {
    select: {
      id: true,
      name: true,
      slug: true,
      appType: true,
      status: true,
    },
  },
  appRole: {
    select: {
      id: true,
      name: true,
      displayName: true,
    },
  },
};

export class InvitationRepository {
  /**
   * Crear una nueva invitación
   */
  async create(data: CreateInvitationDTO): Promise<InvitationWithRelations> {
    const invitation = await prismaMain.tenantInvitation.create({
      data: {
        tenantId: data.tenantId,
        email: data.email.toLowerCase().trim(),
        rolTenant: data.rolTenant || "COLABORADOR",
        appRoleId: data.appRoleId ?? null,
        token: data.token,
        expiresAt: data.expiresAt,
        invitedBy: data.invitedById,
        status: "PENDING",
      },
      include: invitationInclude,
    });

    // Fetch invited by user info
    const invitedByUser = await this.getUserInfo(invitation.invitedBy);

    logger.info({ tenantId: data.tenantId, email: data.email }, "TenantInvitation created");

    return this.mapToInvitationWithRelations(invitation, invitedByUser, null);
  }

  /**
   * Buscar invitación por ID
   */
  async findById(id: string): Promise<InvitationWithRelations | null> {
    const invitation = await prismaMain.tenantInvitation.findUnique({
      where: { id },
      include: invitationInclude,
    });

    if (!invitation) return null;

    const [invitedByUser, acceptedByUser] = await Promise.all([
      this.getUserInfo(invitation.invitedBy),
      invitation.acceptedByUserId ? this.getUserInfo(invitation.acceptedByUserId) : null,
    ]);

    return this.mapToInvitationWithRelations(invitation, invitedByUser, acceptedByUser);
  }

  /**
   * Buscar invitación por token
   */
  async findByToken(token: string): Promise<InvitationWithRelations | null> {
    const invitation = await prismaMain.tenantInvitation.findUnique({
      where: { token },
      include: invitationInclude,
    });

    if (!invitation) return null;

    const [invitedByUser, acceptedByUser] = await Promise.all([
      this.getUserInfo(invitation.invitedBy),
      invitation.acceptedByUserId ? this.getUserInfo(invitation.acceptedByUserId) : null,
    ]);

    return this.mapToInvitationWithRelations(invitation, invitedByUser, acceptedByUser);
  }

  /**
   * Buscar invitación pendiente por email y tenant
   */
  async findPendingByEmailAndTenant(
    email: string,
    tenantId: string
  ): Promise<InvitationWithRelations | null> {
    const invitation = await prismaMain.tenantInvitation.findFirst({
      where: {
        email: email.toLowerCase().trim(),
        tenantId,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
      include: invitationInclude,
    });

    if (!invitation) return null;

    const invitedByUser = await this.getUserInfo(invitation.invitedBy);

    return this.mapToInvitationWithRelations(invitation, invitedByUser, null);
  }

  /**
   * Listar invitaciones de un tenant con filtros
   */
  async findByTenant(
    tenantId: string,
    filters: InvitationFilters = {}
  ): Promise<{
    data: InvitationWithRelations[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 10, status, search } = filters;

    const where: Record<string, unknown> = { tenantId };

    if (status) {
      where.status = status;
    }

    if (search) {
      where.email = { contains: search, mode: "insensitive" };
    }

    const [invitations, total] = await Promise.all([
      prismaMain.tenantInvitation.findMany({
        where,
        include: invitationInclude,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prismaMain.tenantInvitation.count({ where }),
    ]);

    // Fetch user info for all invitations
    const invitedByIds = [...new Set(invitations.map((inv) => inv.invitedBy))];
    const acceptedByIds = [
      ...new Set(
        invitations.filter((inv) => inv.acceptedByUserId).map((inv) => inv.acceptedByUserId!)
      ),
    ];

    const usersMap = await this.getUserInfoBatch([...invitedByIds, ...acceptedByIds]);

    const data = invitations.map((inv) =>
      this.mapToInvitationWithRelations(
        inv,
        usersMap.get(inv.invitedBy) || null,
        inv.acceptedByUserId ? usersMap.get(inv.acceptedByUserId) || null : null
      )
    );

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Listar invitaciones pendientes para un email
   */
  async findPendingByEmail(email: string): Promise<InvitationWithRelations[]> {
    const invitations = await prismaMain.tenantInvitation.findMany({
      where: {
        email: email.toLowerCase().trim(),
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
      include: invitationInclude,
      orderBy: { createdAt: "desc" },
    });

    // Fetch user info for all invitations
    const invitedByIds = [...new Set(invitations.map((inv) => inv.invitedBy))];
    const usersMap = await this.getUserInfoBatch(invitedByIds);

    return invitations.map((inv) =>
      this.mapToInvitationWithRelations(inv, usersMap.get(inv.invitedBy) || null, null)
    );
  }

  /**
   * Actualizar invitación
   */
  async update(id: string, data: UpdateInvitationDTO): Promise<InvitationWithRelations> {
    const updateData: Record<string, unknown> = {};

    if (data.status) {
      updateData.status = data.status;
    }
    if (data.acceptedById) {
      updateData.acceptedByUserId = data.acceptedById;
    }
    if (data.acceptedAt) {
      updateData.acceptedAt = data.acceptedAt;
    }

    const invitation = await prismaMain.tenantInvitation.update({
      where: { id },
      data: updateData,
      include: invitationInclude,
    });

    const [invitedByUser, acceptedByUser] = await Promise.all([
      this.getUserInfo(invitation.invitedBy),
      invitation.acceptedByUserId ? this.getUserInfo(invitation.acceptedByUserId) : null,
    ]);

    logger.info({ id, data }, "TenantInvitation updated");

    return this.mapToInvitationWithRelations(invitation, invitedByUser, acceptedByUser);
  }

  /**
   * Marcar invitación como aceptada
   */
  async markAccepted(id: string, userId: string): Promise<void> {
    await prismaMain.tenantInvitation.update({
      where: { id },
      data: {
        status: "ACCEPTED",
        acceptedByUserId: userId,
        acceptedAt: new Date(),
      },
    });

    logger.info({ id, userId }, "TenantInvitation accepted");
  }

  /**
   * Revocar/cancelar invitación
   */
  async revoke(id: string): Promise<void> {
    await prismaMain.tenantInvitation.update({
      where: { id },
      data: {
        status: "REVOKED",
      },
    });

    logger.info({ id }, "TenantInvitation revoked");
  }

  /**
   * Marcar invitaciones expiradas
   */
  async markExpired(): Promise<number> {
    const result = await prismaMain.tenantInvitation.updateMany({
      where: {
        status: "PENDING",
        expiresAt: { lt: new Date() },
      },
      data: {
        status: "EXPIRED",
      },
    });

    if (result.count > 0) {
      logger.info({ count: result.count }, "Expired invitations marked");
    }

    return result.count;
  }

  /**
   * Eliminar invitación
   */
  async delete(id: string): Promise<void> {
    await prismaMain.tenantInvitation.delete({
      where: { id },
    });

    logger.info({ id }, "TenantInvitation deleted");
  }

  /**
   * Eliminar invitaciones antiguas (cleanup)
   */
  async deleteOldInvitations(daysOld: number = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await prismaMain.tenantInvitation.deleteMany({
      where: {
        createdAt: { lt: cutoffDate },
        status: { in: ["EXPIRED", "REVOKED"] },
      },
    });

    if (result.count > 0) {
      logger.info({ count: result.count, daysOld }, "Old invitations deleted");
    }

    return result.count;
  }

  /**
   * Contar invitaciones pendientes de un tenant
   */
  async countPending(tenantId: string): Promise<number> {
    return prismaMain.tenantInvitation.count({
      where: {
        tenantId,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
    });
  }

  /**
   * Verificar si ya existe invitación pendiente
   */
  async existsPendingInvitation(email: string, tenantId: string): Promise<boolean> {
    const count = await prismaMain.tenantInvitation.count({
      where: {
        email: email.toLowerCase().trim(),
        tenantId,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
    });
    return count > 0;
  }

  /**
   * Reenviar invitación (generar nuevo token y extender expiración)
   */
  async resend(id: string, newToken: string, newExpiresAt: Date): Promise<InvitationWithRelations> {
    const invitation = await prismaMain.tenantInvitation.update({
      where: { id },
      data: {
        token: newToken,
        expiresAt: newExpiresAt,
        status: "PENDING",
      },
      include: invitationInclude,
    });

    const invitedByUser = await this.getUserInfo(invitation.invitedBy);

    logger.info({ id }, "TenantInvitation resent");

    return this.mapToInvitationWithRelations(invitation, invitedByUser, null);
  }

  // ============================================
  // MÉTODOS PRIVADOS PARA CARGAR DATOS DE USUARIO
  // ============================================

  private async getUserInfo(
    userId: string
  ): Promise<{ id: string; email: string; name: string | null } | null> {
    const user = await prismaMain.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });
    return user;
  }

  private async getUserInfoBatch(
    userIds: string[]
  ): Promise<Map<string, { id: string; email: string; name: string | null }>> {
    if (userIds.length === 0) return new Map();

    const users = await prismaMain.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, email: true, name: true },
    });

    return new Map(users.map((u) => [u.id, u]));
  }

  private mapToInvitationWithRelations(
    invitation: {
      id: string;
      tenantId: string;
      email: string;
      rolTenant: string;
      appRoleId: string | null;
      token: string;
      status: string;
      expiresAt: Date;
      invitedBy: string;
      acceptedByUserId: string | null;
      acceptedAt: Date | null;
      createdAt: Date;
      message: string | null;
      tenant: {
        id: string;
        name: string;
        slug: string;
        appType: string;
        status?: string;
      };
    },
    invitedByUser: { id: string; email: string; name: string | null } | null,
    acceptedByUser: { id: string; email: string; name: string | null } | null
  ): InvitationWithRelations {
    return {
      id: invitation.id,
      tenantId: invitation.tenantId,
      email: invitation.email,
      rolTenant: invitation.rolTenant,
      appRoleId: invitation.appRoleId ?? null,
      token: invitation.token,
      status: invitation.status as "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED",
      expiresAt: invitation.expiresAt,
      invitedById: invitation.invitedBy,
      acceptedById: invitation.acceptedByUserId,
      acceptedAt: invitation.acceptedAt,
      createdAt: invitation.createdAt,
      updatedAt: invitation.createdAt, // No hay updatedAt en el schema, usamos createdAt
      tenant: {
        id: invitation.tenant.id,
        name: invitation.tenant.name,
        slug: invitation.tenant.slug,
        appType: invitation.tenant.appType,
        status: invitation.tenant.status,
      },
      invitedBy: invitedByUser,
      acceptedByUser: acceptedByUser,
    };
  }
}

// Instancia singleton
export const invitationRepository = new InvitationRepository();
