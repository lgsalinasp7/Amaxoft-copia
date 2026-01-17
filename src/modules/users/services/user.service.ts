/**
 * Servicio de Usuarios
 *
 * Contiene la lógica de negocio principal para usuarios.
 */

import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { userRepository } from "../repository";
import type {
  CreateUserDTO,
  UpdateUserDTO,
  UserFilters,
  UserListResponse,
  UserWithRelations,
  UserStats,
  MembershipHistoryEntry,
  MembershipChangeRequest,
} from "../types";

export class UserService {
  // ==========================================================================
  // Generación de ID
  // ==========================================================================

  /**
   * Genera ID alfanumérico único para el rol
   */
  async generateCustomId(role: UserRole): Promise<string> {
    return userRepository.generateCustomId(role);
  }

  // ==========================================================================
  // Operaciones CRUD
  // ==========================================================================

  /**
   * Crea un nuevo usuario
   */
  async createUser(data: CreateUserDTO): Promise<UserWithRelations> {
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

    return this.transformUser(user);
  }

  /**
   * Obtiene usuario por ID
   */
  async getUserById(id: string): Promise<UserWithRelations | null> {
    return userRepository.findByIdWithDetails(id);
  }

  /**
   * Obtiene usuario por customId
   */
  async getUserByCustomId(customId: string): Promise<UserWithRelations | null> {
    return userRepository.findByCustomId(customId);
  }

  /**
   * Obtiene usuario por email
   */
  async getUserByEmail(email: string): Promise<UserWithRelations | null> {
    return userRepository.findByEmail(email);
  }

  /**
   * Lista usuarios con filtros
   */
  async getUsers(filters: UserFilters = {}): Promise<UserListResponse> {
    return userRepository.findWithFilters(filters);
  }

  /**
   * Actualiza usuario
   */
  async updateUser(id: string, data: UpdateUserDTO): Promise<UserWithRelations> {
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

    return this.transformUser(user);
  }

  /**
   * Desactiva usuario (soft delete)
   */
  async deactivateUser(id: string): Promise<UserWithRelations> {
    const user = await prisma.user.update({
      where: { id },
      data: { isActive: false },
      include: {
        profile: true,
        advisor: true,
      },
    });

    return this.transformUser(user);
  }

  /**
   * Activa usuario
   */
  async activateUser(id: string): Promise<UserWithRelations> {
    const user = await prisma.user.update({
      where: { id },
      data: { isActive: true },
      include: {
        profile: true,
        advisor: true,
      },
    });

    return this.transformUser(user);
  }

  /**
   * Elimina usuario (hard delete)
   */
  async deleteUser(id: string): Promise<void> {
    await prisma.user.delete({
      where: { id },
    });
  }

  // ==========================================================================
  // Verificaciones
  // ==========================================================================

  /**
   * Verifica si un email ya existe
   */
  async emailExists(email: string, excludeUserId?: string): Promise<boolean> {
    return userRepository.emailExists(email, excludeUserId);
  }

  /**
   * Verifica si un customId ya existe
   */
  async customIdExists(customId: string, excludeUserId?: string): Promise<boolean> {
    return userRepository.customIdExists(customId, excludeUserId);
  }

  // ==========================================================================
  // Búsquedas Específicas
  // ==========================================================================

  /**
   * Obtiene usuarios por rol
   */
  async getUsersByRole(role: UserRole): Promise<UserWithRelations[]> {
    return userRepository.findByRole(role);
  }

  /**
   * Busca usuarios
   */
  async searchUsers(query: string, limit: number = 10): Promise<UserWithRelations[]> {
    return userRepository.search(query, limit);
  }

  // ==========================================================================
  // Membresías
  // ==========================================================================

  /**
   * Obtiene historial de membresías de un usuario
   */
  async getUserMembershipHistory(userId: string): Promise<MembershipHistoryEntry[]> {
    return userRepository.getMembershipHistory(userId) as Promise<MembershipHistoryEntry[]>;
  }

  /**
   * Solicita cambio de membresía
   */
  async requestMembershipChange(request: MembershipChangeRequest): Promise<MembershipHistoryEntry> {
    const { userId, newMembershipId, reason, requestedBy } = request;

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

    const membershipHistory = await userRepository.createMembershipHistory({
      userId,
      membershipId: newMembershipId,
      startDate: new Date(),
      price: Number(newMembership.price),
      status: "PENDING_CHANGE",
      changeReason: reason,
      authorizedBy: requestedBy,
      authorizedAt: new Date(),
    });

    return membershipHistory as MembershipHistoryEntry;
  }

  /**
   * Aprueba cambio de membresía
   */
  async approveMembershipChange(
    historyId: string,
    approvedBy: string
  ): Promise<MembershipHistoryEntry> {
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
    const updatedHistory = await userRepository.updateMembershipHistory(historyId, {
      status: "ACTIVE",
      authorizedBy: approvedBy,
      authorizedAt: new Date(),
    });

    return updatedHistory as MembershipHistoryEntry;
  }

  /**
   * Rechaza cambio de membresía
   */
  async rejectMembershipChange(
    historyId: string,
    rejectedBy: string,
    rejectionReason: string
  ): Promise<MembershipHistoryEntry> {
    const updatedHistory = await userRepository.updateMembershipHistory(historyId, {
      status: "CANCELLED",
      changeReason: rejectionReason,
      authorizedBy: rejectedBy,
      authorizedAt: new Date(),
    });

    return updatedHistory as MembershipHistoryEntry;
  }

  // ==========================================================================
  // Estadísticas
  // ==========================================================================

  /**
   * Obtiene estadísticas de usuarios
   */
  async getUserStats(): Promise<UserStats> {
    return userRepository.getStats();
  }

  // ==========================================================================
  // Métodos Privados
  // ==========================================================================

  /**
   * Transforma usuario con tipos correctos
   */
  private transformUser(user: any): UserWithRelations {
    return {
      ...user,
      advisor: user.advisor
        ? {
            ...user.advisor,
            commissionRate: user.advisor.commissionRate?.toNumber() || 0,
            performanceScore: user.advisor.performanceScore?.toNumber() || 0,
          }
        : undefined,
      profile: user.profile
        ? {
            ...user.profile,
            city: user.profile.cityLegacy || null,
            department: user.profile.departmentLegacy || null,
          }
        : undefined,
    } as UserWithRelations;
  }
}

// Instancia singleton
export const userService = new UserService();
