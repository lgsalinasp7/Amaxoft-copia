/**
 * Servicio de Sincronización de Usuarios
 *
 * Gestiona la sincronización lazy de usuarios entre la BD principal
 * y las BDs de tenant. Solo crea el UsuarioTenant cuando es necesario.
 *
 * NOTA: Las operaciones con UsuarioTenant usan 'any' porque el modelo
 * existe en el schema de tenant, no en el schema principal de Prisma.
 * TODO: Generar cliente Prisma separado para tenant schemas.
 */

import { logger } from "@/infrastructure/logging";
import { prismaMain } from "@/infrastructure/database/prisma-main";
import { getTenantPrisma } from "@/infrastructure/database/prisma-tenant";
import { tenantAccessRepository } from "../repository";

// Tipo para el cliente Prisma del tenant (tiene modelos diferentes al principal)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TenantPrismaClient = any;

export interface SyncUserResult {
  success: boolean;
  usuarioTenantId?: string;
  created?: boolean;
  error?: string;
}

export interface UserDataToSync {
  email: string;
  nombre: string;
  rol: string;
  activo: boolean;
}

export class UserSyncService {
  /**
   * Sincroniza un usuario a la BD del tenant (lazy creation)
   * Solo crea el UsuarioTenant si no existe
   */
  async syncUserToTenant(
    userId: string,
    tenantSlug: string
  ): Promise<SyncUserResult> {
    try {
      // Obtener datos del usuario de la BD principal
      const user = await prismaMain.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          customId: true,
        },
      });

      if (!user) {
        return { success: false, error: "Usuario no encontrado" };
      }

      // Obtener tenant y acceso
      const tenant = await prismaMain.tenant.findUnique({
        where: { slug: tenantSlug },
        select: { id: true, connectionUrl: true, status: true },
      });

      if (!tenant) {
        return { success: false, error: "Tenant no encontrado" };
      }

      if (!tenant.connectionUrl) {
        return { success: false, error: "Tenant no tiene conexión configurada" };
      }

      // Obtener rol del usuario en el tenant
      const access = await tenantAccessRepository.findActiveAccess(
        userId,
        tenant.id
      );

      if (!access) {
        return { success: false, error: "Usuario no tiene acceso al tenant" };
      }

      // Conectar a la BD del tenant
      const tenantPrisma: TenantPrismaClient = await getTenantPrisma(tenantSlug);

      // Verificar si ya existe el UsuarioTenant
      const existingUsuario = await tenantPrisma.usuarioTenant.findUnique({
        where: { mainUserId: userId },
      });

      if (existingUsuario) {
        // Actualizar datos si es necesario
        if (
          existingUsuario.email !== user.email ||
          existingUsuario.nombre !== user.name ||
          existingUsuario.rol !== access.rolTenant
        ) {
          await tenantPrisma.usuarioTenant.update({
            where: { id: existingUsuario.id },
            data: {
              email: user.email,
              nombre: user.name || user.email,
              rol: access.rolTenant,
              updatedAt: new Date(),
            },
          });

          logger.info(
            { userId, tenantSlug, usuarioTenantId: existingUsuario.id },
            "UsuarioTenant updated"
          );
        }

        return {
          success: true,
          usuarioTenantId: existingUsuario.id,
          created: false,
        };
      }

      // Crear UsuarioTenant
      const nuevoUsuario = await tenantPrisma.usuarioTenant.create({
        data: {
          mainUserId: userId,
          email: user.email,
          nombre: user.name || user.email,
          rol: access.rolTenant,
          activo: true,
        },
      });

      logger.info(
        { userId, tenantSlug, usuarioTenantId: nuevoUsuario.id },
        "UsuarioTenant created"
      );

      return {
        success: true,
        usuarioTenantId: nuevoUsuario.id,
        created: true,
      };
    } catch (error) {
      logger.error({ error, userId, tenantSlug }, "Error syncing user to tenant");
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error de sincronización",
      };
    }
  }

  /**
   * Actualiza el rol de un UsuarioTenant cuando cambia en TenantUserAccess
   */
  async updateUserRole(
    userId: string,
    tenantSlug: string,
    newRole: string
  ): Promise<SyncUserResult> {
    try {
      const tenantPrisma: TenantPrismaClient = await getTenantPrisma(tenantSlug);

      const usuarioTenant = await tenantPrisma.usuarioTenant.findUnique({
        where: { mainUserId: userId },
      });

      if (!usuarioTenant) {
        // Si no existe, sincronizar
        return this.syncUserToTenant(userId, tenantSlug);
      }

      await tenantPrisma.usuarioTenant.update({
        where: { id: usuarioTenant.id },
        data: { rol: newRole, updatedAt: new Date() },
      });

      logger.info(
        { userId, tenantSlug, newRole },
        "UsuarioTenant role updated"
      );

      return { success: true, usuarioTenantId: usuarioTenant.id };
    } catch (error) {
      logger.error({ error, userId, tenantSlug }, "Error updating user role");
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al actualizar rol",
      };
    }
  }

  /**
   * Desactiva un UsuarioTenant cuando se revoca el acceso
   */
  async deactivateUser(
    userId: string,
    tenantSlug: string
  ): Promise<SyncUserResult> {
    try {
      const tenantPrisma: TenantPrismaClient = await getTenantPrisma(tenantSlug);

      const usuarioTenant = await tenantPrisma.usuarioTenant.findUnique({
        where: { mainUserId: userId },
      });

      if (!usuarioTenant) {
        // No existe, nada que desactivar
        return { success: true };
      }

      await tenantPrisma.usuarioTenant.update({
        where: { id: usuarioTenant.id },
        data: { activo: false, updatedAt: new Date() },
      });

      logger.info({ userId, tenantSlug }, "UsuarioTenant deactivated");

      return { success: true, usuarioTenantId: usuarioTenant.id };
    } catch (error) {
      logger.error({ error, userId, tenantSlug }, "Error deactivating user");
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al desactivar",
      };
    }
  }

  /**
   * Reactiva un UsuarioTenant cuando se restaura el acceso
   */
  async reactivateUser(
    userId: string,
    tenantSlug: string
  ): Promise<SyncUserResult> {
    try {
      const tenantPrisma: TenantPrismaClient = await getTenantPrisma(tenantSlug);

      const usuarioTenant = await tenantPrisma.usuarioTenant.findUnique({
        where: { mainUserId: userId },
      });

      if (!usuarioTenant) {
        // No existe, sincronizar completo
        return this.syncUserToTenant(userId, tenantSlug);
      }

      await tenantPrisma.usuarioTenant.update({
        where: { id: usuarioTenant.id },
        data: { activo: true, updatedAt: new Date() },
      });

      logger.info({ userId, tenantSlug }, "UsuarioTenant reactivated");

      return { success: true, usuarioTenantId: usuarioTenant.id };
    } catch (error) {
      logger.error({ error, userId, tenantSlug }, "Error reactivating user");
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al reactivar",
      };
    }
  }

  /**
   * Sincroniza datos del usuario cuando cambian en la BD principal
   */
  async syncUserDataToAllTenants(userId: string): Promise<{
    success: boolean;
    synced: string[];
    failed: string[];
  }> {
    const synced: string[] = [];
    const failed: string[] = [];

    // Obtener todos los tenants del usuario
    const accesses = await tenantAccessRepository.findTenantsByUser(userId);

    for (const access of accesses) {
      const result = await this.syncUserToTenant(userId, access.tenant.slug);
      if (result.success) {
        synced.push(access.tenant.slug);
      } else {
        failed.push(access.tenant.slug);
      }
    }

    logger.info(
      { userId, synced: synced.length, failed: failed.length },
      "User data synced to tenants"
    );

    return {
      success: failed.length === 0,
      synced,
      failed,
    };
  }

  /**
   * Obtiene el UsuarioTenant correspondiente a un usuario
   */
  async getUsuarioTenant(
    userId: string,
    tenantSlug: string
  ): Promise<{ id: string; email: string; nombre: string; rol: string } | null> {
    try {
      const tenantPrisma: TenantPrismaClient = await getTenantPrisma(tenantSlug);

      const usuarioTenant = await tenantPrisma.usuarioTenant.findUnique({
        where: { mainUserId: userId },
        select: {
          id: true,
          email: true,
          nombre: true,
          rol: true,
        },
      });

      return usuarioTenant;
    } catch (error) {
      logger.error({ error, userId, tenantSlug }, "Error getting UsuarioTenant");
      return null;
    }
  }

  /**
   * Verifica si un UsuarioTenant existe y está activo
   */
  async isUsuarioTenantActive(
    userId: string,
    tenantSlug: string
  ): Promise<boolean> {
    try {
      const tenantPrisma: TenantPrismaClient = await getTenantPrisma(tenantSlug);

      const usuarioTenant = await tenantPrisma.usuarioTenant.findUnique({
        where: { mainUserId: userId },
        select: { activo: true },
      });

      return usuarioTenant?.activo ?? false;
    } catch {
      return false;
    }
  }
}

// Instancia singleton
export const userSyncService = new UserSyncService();
