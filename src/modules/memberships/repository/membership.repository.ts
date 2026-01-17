/**
 * Repositorio de Membresías
 *
 * Centraliza todas las operaciones de acceso a datos de membresías.
 */

import type { PrismaClient, Membership, MembershipHistory } from "@prisma/client";
import { BaseRepository } from "@/modules/core/repositories/base.repository";
import type { MembershipHistoryWithRelations } from "../types";

// ============================================================================
// Repositorio
// ============================================================================

export class MembershipRepository extends BaseRepository<
  Membership,
  Partial<Membership>,
  Partial<Membership>
> {
  protected modelName = "membership";

  constructor(prisma: PrismaClient) {
    super(prisma);
  }

  // ==========================================================================
  // Métodos de Búsqueda de Membresías
  // ==========================================================================

  /**
   * Obtiene todas las membresías
   */
  async findAll(includeInactive = false): Promise<Membership[]> {
    const where = includeInactive ? {} : { isActive: true };

    return this.prisma.membership.findMany({
      where,
      orderBy: [{ popular: "desc" }, { price: "asc" }],
    });
  }

  /**
   * Obtiene membresía por ID (solo activas)
   */
  async findActiveById(id: string): Promise<Membership | null> {
    return this.prisma.membership.findUnique({
      where: { id, isActive: true },
    });
  }

  // ==========================================================================
  // Métodos de Historial
  // ==========================================================================

  /**
   * Obtiene historial de membresías de un usuario
   */
  async getUserMembershipHistory(userId: string): Promise<MembershipHistoryWithRelations[]> {
    return this.prisma.membershipHistory.findMany({
      where: { userId },
      include: {
        membership: true,
        authorizer: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: { startDate: "desc" },
    }) as Promise<MembershipHistoryWithRelations[]>;
  }

  /**
   * Obtiene membresía activa de un usuario
   */
  async getUserActiveMembership(userId: string): Promise<MembershipHistoryWithRelations | null> {
    return this.prisma.membershipHistory.findFirst({
      where: {
        userId,
        status: "ACTIVE",
        OR: [{ endDate: null }, { endDate: { gt: new Date() } }],
      },
      include: {
        membership: true,
      },
    }) as Promise<MembershipHistoryWithRelations | null>;
  }

  /**
   * Busca historial activo de usuario con membresía
   */
  async findUserActiveHistoryWithMembership(userId: string) {
    return this.prisma.membershipHistory.findFirst({
      where: {
        userId,
        status: "ACTIVE",
      },
      include: { membership: true },
    });
  }

  /**
   * Crea entrada de historial de membresía
   */
  async createHistory(data: {
    userId: string;
    membershipId: string;
    startDate: Date;
    price: number;
    status: string;
    changeReason?: string;
    authorizedBy?: string;
    authorizedAt?: Date | null;
  }): Promise<MembershipHistoryWithRelations> {
    return this.prisma.membershipHistory.create({
      data: {
        userId: data.userId,
        membershipId: data.membershipId,
        startDate: data.startDate,
        price: data.price,
        status: data.status as any,
        changeReason: data.changeReason,
        authorizedBy: data.authorizedBy,
        authorizedAt: data.authorizedAt,
      },
      include: {
        membership: true,
        user: {
          select: {
            email: true,
            name: true,
          },
        },
      },
    }) as Promise<MembershipHistoryWithRelations>;
  }

  /**
   * Actualiza historial de membresía
   */
  async updateHistory(
    id: string,
    data: {
      endDate?: Date;
      status?: string;
    }
  ): Promise<MembershipHistory> {
    return this.prisma.membershipHistory.update({
      where: { id },
      data: {
        endDate: data.endDate,
        status: data.status as any,
      },
    });
  }

  // ==========================================================================
  // Métodos de Usuario
  // ==========================================================================

  /**
   * Busca usuario con historial de membresía
   */
  async findUserWithMembershipHistory(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        membershipHistories: {
          where: { status: "ACTIVE" },
          include: { membership: true },
        },
      },
    });
  }

  /**
   * Actualiza membresía actual del usuario
   */
  async updateUserCurrentMembership(userId: string, membershipId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        currentMembershipId: membershipId,
      },
    });
  }

  /**
   * Verifica si usuario tiene membresía actual
   */
  async userHasCurrentMembership(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { currentMembershipId: true },
    });

    return user?.currentMembershipId !== null;
  }

  // ==========================================================================
  // Métodos de Auditoría
  // ==========================================================================

  /**
   * Crea registro de auditoría
   */
  async createAuditLog(data: {
    userId: string;
    action: string;
    entityType: string;
    entityId: string;
    oldValue?: any;
    newValue: any;
  }): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action as any,
        entityType: data.entityType,
        entityId: data.entityId,
        oldValue: data.oldValue,
        newValue: data.newValue,
        ipAddress: "127.0.0.1",
        userAgent: "System",
        timestamp: new Date(),
      },
    });
  }
}

export default MembershipRepository;
