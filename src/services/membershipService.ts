import { prisma } from "@/lib/prisma";
import { Membership, MembershipHistory, MembershipStatus, Prisma } from "@prisma/client";
import { logger } from "@/lib/logger";

export interface AcquireMembershipData {
  userId: string;
  membershipId: string;
  authorizedBy?: string; // Para cambios que requieren autorización
  changeReason?: string; // Razón del cambio de membresía
}

export interface MembershipWithHistory extends Membership {
  currentUsers?: number;
  history?: MembershipHistory[];
}

class MembershipService {
  /**
   * Obtener todas las membresías activas
   */
  async getMemberships(includeInactive = false): Promise<Membership[]> {
    const where = includeInactive ? {} : { isActive: true };

    return await prisma.membership.findMany({
      where,
      orderBy: [{ popular: "desc" }, { price: "asc" }],
    });
  }

  /**
   * Obtener una membresía por ID
   */
  async getMembershipById(id: string): Promise<Membership | null> {
    return await prisma.membership.findUnique({
      where: { id, isActive: true },
    });
  }

  /**
   * Adquirir membresía (primera vez) o cambiar membresía
   */
  async acquireMembership(data: AcquireMembershipData): Promise<{
    success: boolean;
    membershipHistory?: MembershipHistory;
    error?: string;
  }> {
    try {
      // 1. Validar que el usuario existe
      const user = await prisma.user.findUnique({
        where: { id: data.userId },
        include: {
          membershipHistories: {
            where: { status: "ACTIVE" },
            include: { membership: true },
          },
        },
      });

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

      // 4. Si es cambio de membresía, validar autorización (si es a categoría superior)
      if (hasCurrentMembership && activeMembership) {
        const isUpgrade =
          parseFloat(membership.price.toString()) >
          parseFloat(activeMembership.membership.price.toString());

        // Cambio a categoría superior requiere autorización de ADM1 o CEO
        if (isUpgrade && !data.authorizedBy) {
          return {
            success: false,
            error:
              "Cambio a categoría superior requiere autorización de Administrador Nivel 1 o Dirección General",
          };
        }

        // Cerrar la membresía actual
        await prisma.membershipHistory.update({
          where: { id: activeMembership.id },
          data: {
            endDate: new Date(),
            status: "EXPIRED",
          },
        });
      }

      // 5. Crear nueva entrada en MembershipHistory
      const membershipHistory = await prisma.membershipHistory.create({
        data: {
          userId: data.userId,
          membershipId: data.membershipId,
          startDate: new Date(),
          price: membership.price,
          status: "ACTIVE",
          changeReason: data.changeReason,
          authorizedBy: data.authorizedBy,
          authorizedAt: data.authorizedBy ? new Date() : null,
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
      });

      // 6. Actualizar currentMembershipId del usuario
      await prisma.user.update({
        where: { id: data.userId },
        data: {
          currentMembershipId: data.membershipId,
        },
      });

      // 7. Registrar en audit log
      await prisma.auditLog.create({
        data: {
          userId: data.userId,
          action: hasCurrentMembership ? "UPDATE" : "CREATE",
          entityType: "MembershipHistory",
          entityId: membershipHistory.id,
          oldValue: activeMembership
            ? ({
                membershipId: activeMembership.membershipId,
                membershipName: activeMembership.membership.name,
                price: activeMembership.price.toString(),
              } as any)
            : undefined,
          newValue: {
            membershipId: membership.id,
            membershipName: membership.name,
            price: membership.price.toString(),
          } as any,
          ipAddress: "127.0.0.1",
          userAgent: "System",
          timestamp: new Date(),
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

  /**
   * Obtener historial de membresías de un usuario
   */
  async getUserMembershipHistory(userId: string): Promise<MembershipHistory[]> {
    return await prisma.membershipHistory.findMany({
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
    });
  }

  /**
   * Verificar si un usuario tiene membresía activa
   */
  async hasActiveMembership(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { currentMembershipId: true },
    });

    if (!user || !user.currentMembershipId) {
      return false;
    }

    // Verificar que la membresía esté activa en el historial
    const activeMembership = await prisma.membershipHistory.findFirst({
      where: {
        userId,
        status: "ACTIVE",
        OR: [{ endDate: null }, { endDate: { gt: new Date() } }],
      },
    });

    return activeMembership !== null;
  }

  /**
   * Obtener membresía activa de un usuario
   */
  async getUserActiveMembership(
    userId: string
  ): Promise<(MembershipHistory & { membership: Membership }) | null> {
    return await prisma.membershipHistory.findFirst({
      where: {
        userId,
        status: "ACTIVE",
        OR: [{ endDate: null }, { endDate: { gt: new Date() } }],
      },
      include: {
        membership: true,
      },
    });
  }
}

export const membershipService = new MembershipService();
