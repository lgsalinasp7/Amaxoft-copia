/**
 * Repository para TenantUserAccess
 *
 * Gestiona las operaciones de acceso de usuarios a tenants.
 * Esta es la tabla puente que controla quién tiene acceso a qué tenant.
 */

import { prismaMain } from "@/infrastructure/database/prisma-main";
import { logger } from "@/infrastructure/logging";
import type {
  CreateTenantAccessDTO,
  UpdateTenantAccessDTO,
  TenantAccessWithRelations,
  TenantAccessFilters,
} from "../types";

export class TenantAccessRepository {
  /**
   * Crear un nuevo acceso de usuario a tenant
   */
  async create(data: CreateTenantAccessDTO): Promise<TenantAccessWithRelations> {
    const access = await prismaMain.tenantUserAccess.create({
      data: {
        userId: data.userId,
        tenantId: data.tenantId,
        rolTenant: data.rolTenant || "COLABORADOR",
        appRoleId: data.appRoleId || null, // Nuevo: rol dinámico
        mustChangePassword: data.mustChangePassword ?? true,
        isActive: true,
        invitedBy: data.invitedBy,
        invitedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            customId: true,
          },
        },
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true,
            appType: true,
          },
        },
        appRole: {
          select: {
            id: true,
            name: true,
            displayName: true,
            level: true,
          },
        },
      },
    });

    logger.info(
      { userId: data.userId, tenantId: data.tenantId, appRoleId: data.appRoleId },
      "TenantUserAccess created"
    );

    return access as unknown as TenantAccessWithRelations;
  }

  /**
   * Buscar acceso por userId y tenantId
   */
  async findByUserAndTenant(
    userId: string,
    tenantId: string
  ): Promise<TenantAccessWithRelations | null> {
    const access = await prismaMain.tenantUserAccess.findUnique({
      where: {
        userId_tenantId: { userId, tenantId },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            customId: true,
          },
        },
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true,
            appType: true,
          },
        },
        appRole: {
          select: {
            id: true,
            name: true,
            displayName: true,
            level: true,
          },
        },
      },
    });

    return access as unknown as TenantAccessWithRelations | null;
  }

  /**
   * Buscar acceso activo por userId y tenantId
   */
  async findActiveAccess(
    userId: string,
    tenantId: string
  ): Promise<TenantAccessWithRelations | null> {
    const access = await prismaMain.tenantUserAccess.findFirst({
      where: {
        userId,
        tenantId,
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            customId: true,
          },
        },
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true,
            appType: true,
          },
        },
      },
    });

    return access as unknown as TenantAccessWithRelations | null;
  }

  /**
   * Obtener todos los tenants a los que un usuario tiene acceso
   * Incluye tenants ACTIVE y PENDING para que el usuario pueda ver todos sus tenants
   */
  async findTenantsByUser(userId: string): Promise<TenantAccessWithRelations[]> {
    const accesses = await prismaMain.tenantUserAccess.findMany({
      where: {
        userId,
        isActive: true,
        tenant: {
          status: {
            in: ["ACTIVE", "PENDING"], // Incluir PENDING para mostrar tenants pendientes de aprovisionamiento
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            customId: true,
          },
        },
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true,
            appType: true,
          },
        },
      },
      orderBy: { lastAccessAt: "desc" },
    });

    return accesses as unknown as TenantAccessWithRelations[];
  }

  /**
   * Obtener todos los usuarios de un tenant con paginación
   */
  async findUsersByTenant(
    tenantId: string,
    filters: TenantAccessFilters = {}
  ): Promise<{
    data: TenantAccessWithRelations[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 10, isActive, rolTenant, search } = filters;

    const where: Record<string, unknown> = { tenantId };

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (rolTenant) {
      where.rolTenant = rolTenant;
    }

    if (search) {
      where.user = {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
        ],
      };
    }

    const [accesses, total] = await Promise.all([
      prismaMain.tenantUserAccess.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              customId: true,
            },
          },
          tenant: {
            select: {
              id: true,
              name: true,
              slug: true,
              status: true,
              appType: true,
            },
          },
          appRole: {
            select: {
              id: true,
              name: true,
              displayName: true,
              level: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prismaMain.tenantUserAccess.count({ where }),
    ]);

    return {
      data: accesses as unknown as TenantAccessWithRelations[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Actualizar acceso
   */
  async update(
    userId: string,
    tenantId: string,
    data: UpdateTenantAccessDTO
  ): Promise<TenantAccessWithRelations> {
    const access = await prismaMain.tenantUserAccess.update({
      where: {
        userId_tenantId: { userId, tenantId },
      },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            customId: true,
          },
        },
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true,
            appType: true,
          },
        },
        appRole: {
          select: {
            id: true,
            name: true,
            displayName: true,
            level: true,
          },
        },
      },
    });

    logger.info({ userId, tenantId, data }, "TenantUserAccess updated");

    return access as unknown as TenantAccessWithRelations;
  }

  /**
   * Registrar último acceso al tenant
   */
  async updateLastAccess(userId: string, tenantId: string): Promise<void> {
    await prismaMain.tenantUserAccess.update({
      where: {
        userId_tenantId: { userId, tenantId },
      },
      data: {
        lastAccessAt: new Date(),
      },
    });
  }

  /**
   * Marcar que el usuario cambió su contraseña
   */
  async markPasswordChanged(userId: string, tenantId: string): Promise<void> {
    await prismaMain.tenantUserAccess.update({
      where: {
        userId_tenantId: { userId, tenantId },
      },
      data: {
        mustChangePassword: false,
        passwordChangedAt: new Date(),
      },
    });

    logger.info({ userId, tenantId }, "Password changed flag updated");
  }

  /**
   * Marcar invitación como aceptada
   */
  async markAccepted(userId: string, tenantId: string): Promise<void> {
    await prismaMain.tenantUserAccess.update({
      where: {
        userId_tenantId: { userId, tenantId },
      },
      data: {
        acceptedAt: new Date(),
      },
    });
  }

  /**
   * Revocar acceso (soft delete)
   */
  async revokeAccess(userId: string, tenantId: string, revokedBy?: string): Promise<void> {
    await prismaMain.tenantUserAccess.update({
      where: {
        userId_tenantId: { userId, tenantId },
      },
      data: {
        isActive: false,
        updatedAt: new Date(),
      },
    });

    logger.info({ userId, tenantId, revokedBy }, "TenantUserAccess revoked");
  }

  /**
   * Reactivar acceso previamente revocado
   */
  async reactivateAccess(userId: string, tenantId: string): Promise<void> {
    await prismaMain.tenantUserAccess.update({
      where: {
        userId_tenantId: { userId, tenantId },
      },
      data: {
        isActive: true,
        updatedAt: new Date(),
      },
    });

    logger.info({ userId, tenantId }, "TenantUserAccess reactivated");
  }

  /**
   * Eliminar acceso permanentemente
   */
  async delete(userId: string, tenantId: string): Promise<void> {
    await prismaMain.tenantUserAccess.delete({
      where: {
        userId_tenantId: { userId, tenantId },
      },
    });

    logger.info({ userId, tenantId }, "TenantUserAccess deleted");
  }

  /**
   * Contar usuarios activos de un tenant
   */
  async countActiveUsers(tenantId: string): Promise<number> {
    return prismaMain.tenantUserAccess.count({
      where: {
        tenantId,
        isActive: true,
      },
    });
  }

  /**
   * Verificar si existe acceso (para validaciones rápidas)
   */
  async existsActiveAccess(userId: string, tenantId: string): Promise<boolean> {
    const count = await prismaMain.tenantUserAccess.count({
      where: {
        userId,
        tenantId,
        isActive: true,
      },
    });
    return count > 0;
  }

  /**
   * Revocar todos los accesos de un usuario
   */
  async revokeAllUserAccess(userId: string): Promise<number> {
    const result = await prismaMain.tenantUserAccess.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false, updatedAt: new Date() },
    });

    logger.info({ userId, count: result.count }, "All user accesses revoked");
    return result.count;
  }

  /**
   * Revocar todos los accesos de un tenant (cuando se suspende)
   */
  async revokeAllTenantAccess(tenantId: string): Promise<number> {
    const result = await prismaMain.tenantUserAccess.updateMany({
      where: { tenantId, isActive: true },
      data: { isActive: false, updatedAt: new Date() },
    });

    logger.info({ tenantId, count: result.count }, "All tenant accesses revoked");
    return result.count;
  }
}

// Instancia singleton
export const tenantAccessRepository = new TenantAccessRepository();
