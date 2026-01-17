/**
 * Repositorio de Usuarios
 *
 * Centraliza todas las operaciones de acceso a datos de usuarios.
 */

import type { Prisma, PrismaClient, User, UserRole, MembershipStatus } from "@prisma/client";
import { BaseRepository } from "@/modules/core/repositories/base.repository";
import type { UserFilters, UserWithRelations, UserListResponse } from "../types";

// ============================================================================
// DTOs del Repositorio
// ============================================================================

export interface CreateUserRepoDTO {
  email: string;
  name?: string;
  password?: string;
  role: UserRole;
  customId: string;
  profilePhoto?: string;
  companyName?: string;
  isActive?: boolean;
  acceptedDataPolicy?: boolean;
  acceptedTerms?: boolean;
  acceptedMarketing?: boolean;
  dataConsentDate?: Date;
  termsConsentDate?: Date;
}

export interface UpdateUserRepoDTO {
  name?: string;
  profilePhoto?: string;
  companyName?: string;
  isActive?: boolean;
  currentMembershipId?: string;
}

// ============================================================================
// Repositorio
// ============================================================================

export class UserRepository extends BaseRepository<User, CreateUserRepoDTO, UpdateUserRepoDTO> {
  protected modelName = "user";

  constructor(prisma: PrismaClient) {
    super(prisma);
  }

  // ==========================================================================
  // Includes optimizados
  // ==========================================================================

  private getDetailedInclude() {
    return {
      profile: true,
      advisor: true,
    };
  }

  // ==========================================================================
  // Helper para conversión de tipos
  // ==========================================================================

  private convertAdvisorTypes(advisor: any): any {
    if (!advisor) return undefined;
    return {
      ...advisor,
      commissionRate: advisor.commissionRate?.toNumber() || 0,
      performanceScore: advisor.performanceScore?.toNumber() || 0,
    };
  }

  private transformUser(user: any): UserWithRelations {
    return {
      ...user,
      advisor: this.convertAdvisorTypes(user.advisor),
      profile: user.profile
        ? {
            ...user.profile,
            city: user.profile.cityLegacy || null,
            department: user.profile.departmentLegacy || null,
          }
        : undefined,
    } as UserWithRelations;
  }

  // ==========================================================================
  // Métodos de Búsqueda
  // ==========================================================================

  /**
   * Busca usuario por ID con relaciones
   */
  async findByIdWithDetails(id: string): Promise<UserWithRelations | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: this.getDetailedInclude(),
    });

    return user ? this.transformUser(user) : null;
  }

  /**
   * Busca usuario por customId
   */
  async findByCustomId(customId: string): Promise<UserWithRelations | null> {
    const user = await this.prisma.user.findUnique({
      where: { customId },
      include: this.getDetailedInclude(),
    });

    return user ? this.transformUser(user) : null;
  }

  /**
   * Busca usuario por email
   */
  async findByEmail(email: string): Promise<UserWithRelations | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: this.getDetailedInclude(),
    });

    return user ? this.transformUser(user) : null;
  }

  /**
   * Busca usuarios por rol
   */
  async findByRole(role: UserRole): Promise<UserWithRelations[]> {
    const users = await this.prisma.user.findMany({
      where: { role, isActive: true },
      include: this.getDetailedInclude(),
      orderBy: { name: "asc" },
    });

    return users.map((user) => this.transformUser(user));
  }

  // ==========================================================================
  // Métodos de Listado con Filtros
  // ==========================================================================

  /**
   * Lista usuarios con filtros y paginación
   */
  async findWithFilters(filters: UserFilters): Promise<UserListResponse> {
    const { role, isActive, city, department, search, page = 1, limit = 10 } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (role) where.role = role;
    if (isActive !== undefined) where.isActive = isActive;

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { customId: { contains: search, mode: "insensitive" } },
        { companyName: { contains: search, mode: "insensitive" } },
      ];
    }

    if (city || department) {
      where.profile = {};
      if (city) where.profile.city = { contains: city, mode: "insensitive" };
      if (department) where.profile.department = { contains: department, mode: "insensitive" };
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: this.getDetailedInclude(),
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users: users.map((user) => this.transformUser(user)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Busca usuarios
   */
  async search(query: string, limit: number = 10): Promise<UserWithRelations[]> {
    const users = await this.prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
          { customId: { contains: query, mode: "insensitive" } },
          { companyName: { contains: query, mode: "insensitive" } },
        ],
        isActive: true,
      },
      include: this.getDetailedInclude(),
      take: limit,
      orderBy: { name: "asc" },
    });

    return users.map((user) => this.transformUser(user));
  }

  // ==========================================================================
  // Métodos de Verificación
  // ==========================================================================

  /**
   * Verifica si un email ya existe
   */
  async emailExists(email: string, excludeUserId?: string): Promise<boolean> {
    const user = await this.prisma.user.findFirst({
      where: {
        email,
        ...(excludeUserId && { id: { not: excludeUserId } }),
      },
    });

    return !!user;
  }

  /**
   * Verifica si un customId ya existe
   */
  async customIdExists(customId: string, excludeUserId?: string): Promise<boolean> {
    const user = await this.prisma.user.findFirst({
      where: {
        customId,
        ...(excludeUserId && { id: { not: excludeUserId } }),
      },
    });

    return !!user;
  }

  // ==========================================================================
  // Métodos de ID Generation
  // ==========================================================================

  /**
   * Genera ID alfanumérico único
   */
  async generateCustomId(role: UserRole): Promise<string> {
    const sequence = await this.prisma.userIdSequence.findUnique({
      where: { rolePrefix: role },
    });

    if (!sequence) {
      throw new Error(`Secuencia no encontrada para rol: ${role}`);
    }

    const newNumber = sequence.lastNumber + 1;
    const customId = `${role}-${newNumber.toString().padStart(6, "0")}`;

    await this.prisma.userIdSequence.update({
      where: { rolePrefix: role },
      data: { lastNumber: newNumber },
    });

    return customId;
  }

  // ==========================================================================
  // Métodos de Membresía
  // ==========================================================================

  /**
   * Obtiene historial de membresías
   */
  async getMembershipHistory(userId: string) {
    return this.prisma.membershipHistory.findMany({
      where: { userId },
      include: {
        membership: true,
        authorizer: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Crea entrada de historial de membresía
   */
  async createMembershipHistory(data: {
    userId: string;
    membershipId: string;
    startDate: Date;
    price: number;
    status: MembershipStatus;
    changeReason?: string;
    authorizedBy?: string;
    authorizedAt?: Date;
  }) {
    const createData: Prisma.MembershipHistoryCreateInput = {
      user: { connect: { id: data.userId } },
      membership: { connect: { id: data.membershipId } },
      startDate: data.startDate,
      price: data.price,
      status: data.status,
      changeReason: data.changeReason,
      authorizedAt: data.authorizedAt,
      ...(data.authorizedBy ? { authorizer: { connect: { id: data.authorizedBy } } } : {}),
    };
    return this.prisma.membershipHistory.create({
      data: createData,
      include: {
        membership: true,
        authorizer: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
      },
    });
  }

  /**
   * Actualiza historial de membresía
   */
  async updateMembershipHistory(
    id: string,
    data: {
      status?: MembershipStatus;
      changeReason?: string;
      authorizedBy?: string;
      authorizedAt?: Date;
    }
  ) {
    const updateData: Prisma.MembershipHistoryUpdateInput = {
      status: data.status,
      changeReason: data.changeReason,
      authorizedAt: data.authorizedAt,
      ...(data.authorizedBy ? { authorizer: { connect: { id: data.authorizedBy } } } : {}),
    };
    return this.prisma.membershipHistory.update({
      where: { id },
      data: updateData,
      include: {
        membership: true,
        authorizer: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
      },
    });
  }

  // ==========================================================================
  // Métodos de Estadísticas
  // ==========================================================================

  /**
   * Obtiene estadísticas de usuarios
   */
  async getStats() {
    const [totalUsers, activeUsers, usersByRole, recentUsers] = await Promise.all([
      this.count(),
      this.count({ isActive: true } as any),
      this.prisma.user.groupBy({
        by: ["role"],
        _count: { role: true },
      }),
      this.prisma.user.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          profile: {
            select: {
              cityLegacy: true,
              departmentLegacy: true,
            },
          },
        },
      }),
    ]);

    return {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      usersByRole: usersByRole.reduce(
        (acc, item) => {
          acc[item.role] = item._count.role;
          return acc;
        },
        {} as Record<string, number>
      ),
      recentUsers: recentUsers.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        customId: user.customId,
        createdAt: user.createdAt,
        city: user.profile?.cityLegacy,
        department: user.profile?.departmentLegacy,
      })),
    };
  }
}

export default UserRepository;
