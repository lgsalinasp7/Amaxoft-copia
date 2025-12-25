/**
 * Repositorio de Usuarios
 *
 * Centraliza las queries de usuarios.
 */

import type { PrismaClient, User, UserRole } from "@prisma/client";
import { BaseRepository } from "./base.repository";

export interface CreateUserDTO {
  email: string;
  name?: string;
  role?: UserRole;
  password?: string;
  customId?: string;
  emailVerified?: Date;
  hasCompletedPurchase?: boolean;
}

export interface UpdateUserDTO {
  email?: string;
  name?: string;
  role?: UserRole;
  password?: string;
  emailVerified?: Date;
  hasCompletedPurchase?: boolean;
  purchaseDate?: Date;
  membershipId?: string | null;
  currentMembershipId?: string | null;
}

export class UserRepository extends BaseRepository<User, CreateUserDTO, UpdateUserDTO> {
  protected modelName = "user";

  constructor(prisma: PrismaClient) {
    super(prisma);
  }

  /**
   * Busca usuario por email
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
  }

  /**
   * Busca usuario por email con membresía
   */
  async findByEmailWithMembership(email: string): Promise<User | null> {
    return (this.prisma.user as any).findUnique({
      where: { email: email.toLowerCase() },
      include: {
        membership: true,
        currentMembership: true,
      },
    });
  }

  /**
   * Busca usuario por customId
   */
  async findByCustomId(customId: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { customId },
    });
  }

  /**
   * Busca usuario por teléfono en el perfil
   */
  async findByPhone(phone: string): Promise<User | null> {
    return (this.prisma.user as any).findFirst({
      where: {
        profile: {
          phone: phone,
        },
      },
      include: {
        profile: true,
      },
    });
  }

  /**
   * Busca usuarios por rol
   */
  async findByRole(role: UserRole): Promise<User[]> {
    return this.prisma.user.findMany({
      where: { role },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Busca usuarios con membresía activa
   * Nota: Los usuarios con membresía activa son aquellos que tienen
   * currentMembershipId y han completado la compra.
   */
  async findWithActiveMembership(): Promise<User[]> {
    return this.prisma.user.findMany({
      where: {
        hasCompletedPurchase: true,
        currentMembershipId: { not: null },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Busca usuarios con compra completada
   */
  async findWithCompletedPurchase(): Promise<User[]> {
    return this.prisma.user.findMany({
      where: { hasCompletedPurchase: true },
      orderBy: { purchaseDate: "desc" },
    });
  }

  /**
   * Busca usuarios por email parcial
   */
  async searchByEmail(emailFragment: string, limit: number = 10): Promise<User[]> {
    return this.prisma.user.findMany({
      where: {
        email: {
          contains: emailFragment.toLowerCase(),
          mode: "insensitive",
        },
      },
      take: limit,
      orderBy: { email: "asc" },
    });
  }

  /**
   * Busca usuarios por nombre (en el campo name o en el perfil)
   */
  async searchByName(name: string, limit: number = 10): Promise<User[]> {
    return (this.prisma.user as any).findMany({
      where: {
        OR: [
          { name: { contains: name, mode: "insensitive" } },
          { profile: { firstName: { contains: name, mode: "insensitive" } } },
          { profile: { lastName: { contains: name, mode: "insensitive" } } },
        ],
      },
      take: limit,
      orderBy: { name: "asc" },
      include: {
        profile: true,
      },
    });
  }

  /**
   * Actualiza estado de compra
   */
  async completePurchase(
    userId: string,
    membershipId: string
  ): Promise<User> {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        hasCompletedPurchase: true,
        purchaseDate: new Date(),
        membershipId,
        currentMembershipId: membershipId,
      },
    });
  }

  /**
   * Verifica email
   */
  async verifyEmail(userId: string): Promise<User> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { emailVerified: new Date() },
    });
  }

  /**
   * Actualiza último login
   */
  async updateLastLogin(userId: string): Promise<User> {
    return (this.prisma.user as any).update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  }

  /**
   * Cuenta usuarios por rol
   */
  async countByRole(role: UserRole): Promise<number> {
    return this.prisma.user.count({
      where: { role },
    });
  }

  /**
   * Obtiene estadísticas de usuarios
   */
  async getStats(): Promise<{
    total: number;
    withPurchase: number;
    verified: number;
    byRole: Record<string, number>;
  }> {
    const [total, withPurchase, verified, adm1, adm2, ceo1] = await Promise.all([
      this.count(),
      this.count({ hasCompletedPurchase: true } as any),
      this.count({ emailVerified: { not: null } } as any),
      this.countByRole("ADM1"),
      this.countByRole("ADM2"),
      this.countByRole("CEO1"),
    ]);

    return {
      total,
      withPurchase,
      verified,
      byRole: {
        ADM1: adm1,
        ADM2: adm2,
        CEO1: ceo1,
      },
    };
  }
}

export default UserRepository;

