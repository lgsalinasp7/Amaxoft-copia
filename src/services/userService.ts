import { UserRole, UserType, DocumentType, TaxRegime, CompanyTaxRegime } from "@prisma/client";
import { logger } from "@/lib/logger";
import { ExtendedUser, ExtendedProfile } from "@/types/auth-extended";
import { prisma } from "@/lib/prisma";

export interface CreateUserData {
  email: string;
  name?: string;
  password?: string;
  role: UserRole;
  userType: UserType;
  fullName?: string;
  documentType?: DocumentType;
  documentNumber?: string;
  taxRegime?: TaxRegime;
  rutNumber?: string;
  companyName?: string;
  nit?: string;
  companyTaxRegime?: CompanyTaxRegime;
  legalRepresentativeName?: string;
  legalRepresentativeDocument?: string;
  phone: string;
  address: string;
  city: string;
  department: string;
  profilePhoto?: string;
  // Consentimientos legales (Ley 1581/2012)
  acceptedDataPolicy?: boolean;
  acceptedTerms?: boolean;
  acceptedMarketing?: boolean;
  dataConsentDate?: Date;
  termsConsentDate?: Date;
}

export interface UpdateUserData {
  name?: string;
  profilePhoto?: string;
  companyName?: string;
  isActive?: boolean;
  profile?: {
    phone?: string;
    address?: string;
    city?: string;
    department?: string;
    fullName?: string;
    companyName?: string;
  };
}

export interface UserFilters {
  role?: UserRole;
  isActive?: boolean;
  city?: string;
  department?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UserListResponse {
  users: ExtendedUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class UserService {
  // Helper para convertir tipos Decimal a number
  private convertAdvisorTypes(advisor: any): any {
    if (!advisor) return undefined;
    return {
      ...advisor,
      commissionRate: advisor.commissionRate?.toNumber() || 0,
      performanceScore: advisor.performanceScore?.toNumber() || 0,
    };
  }

  // Generar ID alfanumérico único
  async generateCustomId(role: UserRole): Promise<string> {
    const sequence = await prisma.userIdSequence.findUnique({
      where: { rolePrefix: role },
    });

    if (!sequence) {
      throw new Error(`Secuencia no encontrada para rol: ${role}`);
    }

    const newNumber = sequence.lastNumber + 1;
    const customId = `${role}-${newNumber.toString().padStart(6, "0")}`;

    await prisma.userIdSequence.update({
      where: { rolePrefix: role },
      data: { lastNumber: newNumber },
    });

    return customId;
  }

  // Crear usuario
  async createUser(data: CreateUserData): Promise<ExtendedUser> {
    const customId = await this.generateCustomId(data.role);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password: data.password,
        role: data.role,
        customId,
        profilePhoto: data.profilePhoto,
        companyName: data.companyName,
        // Consentimientos legales (Ley 1581/2012)
        acceptedDataPolicy: data.acceptedDataPolicy || false,
        acceptedTerms: data.acceptedTerms || false,
        acceptedMarketing: data.acceptedMarketing || false,
        dataConsentDate: data.dataConsentDate,
        termsConsentDate: data.termsConsentDate,
        profile: {
          create: {
            userType: data.userType,
            email: data.email,
            phone: data.phone,
            address: data.address,
            cityLegacy: data.city,
            departmentLegacy: data.department,
            fullName: data.fullName,
            documentType: data.documentType,
            documentNumber: data.documentNumber,
            taxRegime: data.taxRegime,
            rutNumber: data.rutNumber,
            companyName: data.companyName,
            nit: data.nit,
            companyTaxRegime: data.companyTaxRegime,
            legalRepresentativeName: data.legalRepresentativeName,
            legalRepresentativeDocument: data.legalRepresentativeDocument,
          },
        },
      },
      include: {
        profile: true,
        advisor: true,
      },
    });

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
    } as ExtendedUser;
  }

  // Obtener usuario por ID
  async getUserById(id: string): Promise<ExtendedUser | null> {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
        advisor: true,
      },
    });

    return user as ExtendedUser | null;
  }

  // Obtener usuario por customId
  async getUserByCustomId(customId: string): Promise<ExtendedUser | null> {
    const user = await prisma.user.findUnique({
      where: { customId },
      include: {
        profile: true,
        advisor: true,
      },
    });

    return user as ExtendedUser | null;
  }

  // Obtener usuario por email
  async getUserByEmail(email: string): Promise<ExtendedUser | null> {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
        advisor: true,
      },
    });

    return user as ExtendedUser | null;
  }

  // Listar usuarios con filtros y paginación
  async getUsers(filters: UserFilters = {}): Promise<UserListResponse> {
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
      prisma.user.findMany({
        where,
        include: {
          profile: true,
          advisor: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      users: users.map((user) => ({
        ...user,
        advisor: this.convertAdvisorTypes(user.advisor),
        profile: user.profile
          ? {
              ...user.profile,
              city: user.profile.cityLegacy || null,
              department: user.profile.departmentLegacy || null,
            }
          : undefined,
      })) as ExtendedUser[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Actualizar usuario
  async updateUser(id: string, data: UpdateUserData): Promise<ExtendedUser> {
    logger.debug({ userId: id, updateData: data }, "Updating user");

    const updateData: any = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.profilePhoto !== undefined) updateData.profilePhoto = data.profilePhoto;
    if (data.companyName !== undefined) updateData.companyName = data.companyName;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    const user = await prisma.user.update({
      where: { id },
      data: {
        ...updateData,
        ...(data.profile && {
          profile: {
            update: data.profile,
          },
        }),
      },
      include: {
        profile: true,
        advisor: true,
      },
    });

    logger.info({ userId: user.id, userName: user.name }, "User updated successfully");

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
    } as ExtendedUser;
  }

  // Desactivar usuario (soft delete)
  async deactivateUser(id: string): Promise<ExtendedUser> {
    const user = await prisma.user.update({
      where: { id },
      data: { isActive: false },
      include: {
        profile: true,
        advisor: true,
      },
    });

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
    } as ExtendedUser;
  }

  // Activar usuario
  async activateUser(id: string): Promise<ExtendedUser> {
    const user = await prisma.user.update({
      where: { id },
      data: { isActive: true },
      include: {
        profile: true,
        advisor: true,
      },
    });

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
    } as ExtendedUser;
  }

  // Eliminar usuario (hard delete)
  async deleteUser(id: string): Promise<void> {
    await prisma.user.delete({
      where: { id },
    });
  }

  // Obtener historial de membresías de un usuario
  async getUserMembershipHistory(userId: string) {
    return await prisma.membershipHistory.findMany({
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

  // Solicitar cambio de membresía
  async requestMembershipChange(
    userId: string,
    newMembershipId: string,
    reason: string,
    requestedBy: string
  ) {
    const user = await this.getUserById(userId);
    if (!user) {
      throw new Error("Usuario no encontrado");
    }

    const newMembership = await prisma.membership.findUnique({
      where: { id: newMembershipId },
    });

    if (!newMembership) {
      throw new Error("Membresía no encontrada");
    }

    // Crear solicitud de cambio
    const membershipHistory = await prisma.membershipHistory.create({
      data: {
        userId,
        membershipId: newMembershipId,
        startDate: new Date(),
        price: newMembership.price,
        status: "PENDING_CHANGE",
        changeReason: reason,
        authorizedBy: requestedBy,
        authorizedAt: new Date(),
      },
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

    return membershipHistory;
  }

  // Aprobar cambio de membresía
  async approveMembershipChange(historyId: string, approvedBy: string) {
    const history = await prisma.membershipHistory.findUnique({
      where: { id: historyId },
    });

    if (!history) {
      throw new Error("Historial de membresía no encontrado");
    }

    // Actualizar membresía actual del usuario
    await prisma.user.update({
      where: { id: history.userId },
      data: { currentMembershipId: history.membershipId },
    });

    // Actualizar historial
    const updatedHistory = await prisma.membershipHistory.update({
      where: { id: historyId },
      data: {
        status: "ACTIVE",
        authorizedBy: approvedBy,
        authorizedAt: new Date(),
      },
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

    return updatedHistory;
  }

  // Rechazar cambio de membresía
  async rejectMembershipChange(historyId: string, rejectedBy: string, rejectionReason: string) {
    const updatedHistory = await prisma.membershipHistory.update({
      where: { id: historyId },
      data: {
        status: "CANCELLED",
        changeReason: rejectionReason,
        authorizedBy: rejectedBy,
        authorizedAt: new Date(),
      },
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

    return updatedHistory;
  }

  // Obtener estadísticas de usuarios
  async getUserStats() {
    const [totalUsers, activeUsers, usersByRole, usersByCity, recentUsers] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.user.groupBy({
        by: ["role"],
        _count: { role: true },
      }),
      prisma.user.groupBy({
        by: ["role"],
        _count: { role: true },
      }),
      prisma.user.findMany({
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

  // Verificar si un email ya existe
  async emailExists(email: string, excludeUserId?: string): Promise<boolean> {
    const user = await prisma.user.findFirst({
      where: {
        email,
        ...(excludeUserId && { id: { not: excludeUserId } }),
      },
    });

    return !!user;
  }

  // Verificar si un customId ya existe
  async customIdExists(customId: string, excludeUserId?: string): Promise<boolean> {
    const user = await prisma.user.findFirst({
      where: {
        customId,
        ...(excludeUserId && { id: { not: excludeUserId } }),
      },
    });

    return !!user;
  }

  // Obtener usuarios por rol
  async getUsersByRole(role: UserRole): Promise<ExtendedUser[]> {
    const users = await prisma.user.findMany({
      where: { role, isActive: true },
      include: {
        profile: true,
        advisor: true,
      },
      orderBy: { name: "asc" },
    });

    return users.map((user) => ({
      ...user,
      advisor: this.convertAdvisorTypes(user.advisor),
      profile: user.profile
        ? {
            ...user.profile,
            city: user.profile.cityLegacy || null,
            department: user.profile.departmentLegacy || null,
          }
        : undefined,
    })) as ExtendedUser[];
  }

  // Buscar usuarios
  async searchUsers(query: string, limit: number = 10): Promise<ExtendedUser[]> {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
          { customId: { contains: query, mode: "insensitive" } },
          { companyName: { contains: query, mode: "insensitive" } },
        ],
        isActive: true,
      },
      include: {
        profile: true,
        advisor: true,
      },
      take: limit,
      orderBy: { name: "asc" },
    });

    return users.map((user) => ({
      ...user,
      advisor: this.convertAdvisorTypes(user.advisor),
      profile: user.profile
        ? {
            ...user.profile,
            city: user.profile.cityLegacy || null,
            department: user.profile.departmentLegacy || null,
          }
        : undefined,
    })) as ExtendedUser[];
  }
}

export const userService = new UserService();
