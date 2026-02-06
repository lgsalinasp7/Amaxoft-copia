/**
 * Servicio de Tenants
 *
 * Gestiona la lógica de negocio para la creación,
 * aprovisionamiento y gestión de tenants.
 */

import { logger } from "@/lib/logger";
import { TenantRepository, tenantRepository } from "../repository/tenant.repository";
import { NeonBranchService, getNeonBranchService } from "./neon-branch.service";
import type {
  Tenant,
  TenantFilters,
  CreateTenantDTO,
  UpdateTenantDTO,
  ProvisionResult,
  TenantMetrics,
} from "../types";
import type { PaginatedResponse } from "@/shared/types";

export class TenantService {
  private repository: TenantRepository;
  private neonService: NeonBranchService;

  constructor(repository?: TenantRepository, neonService?: NeonBranchService) {
    this.repository = repository || tenantRepository;
    this.neonService = neonService || getNeonBranchService();
  }

  /**
   * Crear un nuevo tenant (sin aprovisionar)
   *
   * El tenant se crea en estado PENDING hasta que se aprueba
   * y se ejecuta el aprovisionamiento.
   */
  async create(data: CreateTenantDTO): Promise<Tenant> {
    // Validar que no exista un tenant con el mismo nombre
    const existing = await this.repository.findBySlug(this.generateSlug(data.name));

    if (existing) {
      throw new Error(`Ya existe un tenant con el nombre "${data.name}"`);
    }

    // Asegurar que appTypeConfigId esté asignado
    if (!data.appTypeConfigId && data.appType) {
      try {
        const { roleManagementService } = await import("@/modules/role-management");
        const appTypeConfig = await roleManagementService.getAppTypeByCode(data.appType);

        if (appTypeConfig) {
          data.appTypeConfigId = appTypeConfig.id;
        } else {
          // Inicializar el tipo de app si no existe
          await roleManagementService.initializeAppType(data.appType);
          const newConfig = await roleManagementService.getAppTypeByCode(data.appType);
          if (newConfig) {
            data.appTypeConfigId = newConfig.id;
          }
        }

        logger.info(
          { appType: data.appType, appTypeConfigId: data.appTypeConfigId },
          "AppTypeConfig resolved for new tenant"
        );
      } catch (error) {
        logger.warn(
          {
            error: error instanceof Error ? error.message : String(error),
            appType: data.appType,
          },
          "Failed to resolve AppTypeConfig for new tenant (non-critical)"
        );
      }
    }

    return this.repository.create(data);
  }

  /**
   * Aprovisionar un tenant
   *
   * Crea el branch en Neon y configura la base de datos
   * del tenant para su uso.
   */
  async provision(tenantId: string): Promise<ProvisionResult> {
    // Obtener tenant
    const tenant = await this.repository.findById(tenantId);

    if (!tenant) {
      throw new Error(`Tenant ${tenantId} no encontrado`);
    }

    if (tenant.status !== "PENDING") {
      throw new Error(`El tenant ya fue aprovisionado (estado: ${tenant.status})`);
    }

    // Verificar si Neon está configurado
    const useSimulation = !this.neonService.isConfigured();

    let branchResult;

    if (useSimulation) {
      logger.warn({ tenantId }, "Neon no configurado, usando modo simulado");
      branchResult = await this.neonService.createBranchSimulated({
        tenantId: tenant.id,
        tenantSlug: tenant.slug,
        tenantName: tenant.name,
      });
    } else {
      // Crear branch en Neon
      branchResult = await this.neonService.createBranch({
        tenantId: tenant.id,
        tenantSlug: tenant.slug,
        tenantName: tenant.name,
      });
    }

    // Actualizar tenant con datos del branch
    const updatedTenant = await this.repository.updateProvisionData(tenantId, {
      branchId: branchResult.branchId,
      connectionUrl: branchResult.connectionUrl,
      status: "ACTIVE",
      activatedAt: new Date(),
    });

    // Inicializar roles y permisos del tipo de app automáticamente
    if (updatedTenant.appType) {
      try {
        const { roleManagementService } = await import("@/modules/role-management");
        await roleManagementService.initializeAppType(updatedTenant.appType);
        logger.info({ appType: updatedTenant.appType, tenantId }, "Roles initialized for tenant");

        // Verificar y asignar appTypeConfigId si falta
        if (!updatedTenant.appTypeConfigId) {
          const appTypeConfig = await roleManagementService.getAppTypeByCode(
            updatedTenant.appType
          );
          if (appTypeConfig) {
            // Actualizar directamente el campo appTypeConfigId via prisma
            const { prismaMain } = await import("@/infrastructure/database/prisma-main");
            await prismaMain.tenant.update({
              where: { id: tenantId },
              data: { appTypeConfigId: appTypeConfig.id },
            });
            updatedTenant.appTypeConfigId = appTypeConfig.id;
            logger.info(
              { tenantId, appTypeConfigId: appTypeConfig.id },
              "appTypeConfigId assigned during provision"
            );
          }
        }
      } catch (error) {
        logger.warn(
          {
            error: error instanceof Error ? error.message : String(error),
            appType: updatedTenant.appType,
            tenantId,
          },
          "Failed to initialize roles (non-critical)"
        );
        // No fallar el aprovisionamiento si falla la inicialización de roles
      }
    }

    // TODO: Crear usuario admin del tenant
    // TODO: Enviar email con credenciales

    return {
      success: true,
      tenant: updatedTenant,
      branchId: branchResult.branchId,
      branchName: branchResult.branchName,
      connectionUrl: branchResult.connectionUrl,
      adminCredentials: {
        email: tenant.email,
        temporaryPassword: this.generateTemporaryPassword(),
      },
    };
  }

  /**
   * Obtener tenant por ID
   */
  async getById(id: string): Promise<Tenant | null> {
    return this.repository.findById(id);
  }

  /**
   * Obtener tenant por slug
   */
  async getBySlug(slug: string): Promise<Tenant | null> {
    return this.repository.findBySlug(slug);
  }

  /**
   * Listar tenants con filtros
   */
  async list(filters: TenantFilters): Promise<PaginatedResponse<Tenant>> {
    return this.repository.findMany(filters);
  }

  /**
   * Actualizar tenant
   */
  async update(id: string, data: UpdateTenantDTO): Promise<Tenant> {
    return this.repository.update(id, data);
  }

  /**
   * Suspender tenant
   */
  async suspend(id: string, reason?: string): Promise<Tenant> {
    const tenant = await this.repository.findById(id);

    if (!tenant) {
      throw new Error(`Tenant ${id} no encontrado`);
    }

    // TODO: Registrar en audit log con razón

    return this.repository.updateStatus(id, "SUSPENDED");
  }

  /**
   * Reactivar tenant
   */
  async reactivate(id: string): Promise<Tenant> {
    const tenant = await this.repository.findById(id);

    if (!tenant) {
      throw new Error(`Tenant ${id} no encontrado`);
    }

    if (tenant.status !== "SUSPENDED") {
      throw new Error(`El tenant no está suspendido (estado: ${tenant.status})`);
    }

    return this.repository.updateStatus(id, "ACTIVE");
  }

  /**
   * Cancelar tenant
   *
   * Cancela el tenant y elimina el branch de Neon.
   */
  async cancel(id: string): Promise<void> {
    const tenant = await this.repository.findById(id);

    if (!tenant) {
      throw new Error(`Tenant ${id} no encontrado`);
    }

    // Eliminar branch de Neon si existe
    if (tenant.branchId && this.neonService.isConfigured()) {
      try {
        await this.neonService.deleteBranch(tenant.branchId);
      } catch (error) {
        logger.error(
          {
            error: error instanceof Error ? error.message : String(error),
            branchId: tenant.branchId,
          },
          "Error eliminando branch"
        );
        // Continuar con la cancelación aunque falle la eliminación
      }
    }

    // Actualizar estado a cancelado
    await this.repository.updateStatus(id, "CANCELLED");
  }

  /**
   * Eliminar tenant permanentemente
   *
   * IMPORTANTE: Esta acción es IRREVERSIBLE.
   * Solo se puede eliminar un tenant que esté SUSPENDIDO.
   * Elimina:
   * - El branch de Neon (base de datos del tenant)
   * - Todos los accesos de usuarios al tenant
   * - El registro del tenant en la base de datos principal
   */
  async deletePermanently(id: string): Promise<{ success: boolean; deletedName: string }> {
    const tenant = await this.repository.findById(id);

    if (!tenant) {
      throw new Error(`Tenant ${id} no encontrado`);
    }

    // Solo se puede eliminar un tenant suspendido
    if (tenant.status !== "SUSPENDED") {
      throw new Error(
        `Solo se pueden eliminar tenants suspendidos. Estado actual: ${tenant.status}. Suspenda el tenant primero.`
      );
    }

    const tenantName = tenant.name;

    logger.warn(
      { tenantId: id, tenantName, branchId: tenant.branchId },
      "Iniciando eliminación permanente de tenant"
    );

    // 1. Eliminar branch de Neon si existe
    if (tenant.branchId && this.neonService.isConfigured()) {
      try {
        await this.neonService.deleteBranch(tenant.branchId);
        logger.info({ branchId: tenant.branchId }, "Branch de Neon eliminado");
      } catch (error) {
        logger.error(
          {
            error: error instanceof Error ? error.message : String(error),
            branchId: tenant.branchId,
          },
          "Error eliminando branch de Neon - continuando con eliminación"
        );
        // Continuar aunque falle la eliminación del branch
      }
    }

    // 2. Eliminar el tenant (esto debería eliminar en cascada TenantUserAccess)
    await this.repository.delete(id);

    logger.warn({ tenantId: id, tenantName }, "Tenant eliminado permanentemente");

    return { success: true, deletedName: tenantName };
  }

  /**
   * Obtener métricas de un tenant
   */
  async getMetrics(tenantId: string): Promise<TenantMetrics> {
    const tenant = await this.repository.findById(tenantId);

    if (!tenant) {
      throw new Error(`Tenant ${tenantId} no encontrado`);
    }

    // TODO: Consultar BD del tenant para obtener métricas reales
    // Por ahora, retornamos datos simulados

    return {
      tenantId,
      totalUsers: 0,
      activeUsers: 0,
      totalOrdenes: 0,
      ordenesThisMonth: 0,
      completedOrdenes: 0,
      lastActivity: tenant.lastAccessAt ?? null,
      storageUsedMB: 0,
    };
  }

  /**
   * Obtener resumen de todos los tenants
   */
  async getSummary(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    recentlyCreated: Tenant[];
    expiringSoon: Tenant[];
  }> {
    const byStatus = await this.repository.countByStatus();
    const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
    const expiringSoon = await this.repository.findExpiringTenants(30);

    // Obtener los 5 más recientes
    const recent = await this.repository.findMany({ limit: 5 });

    return {
      total,
      byStatus,
      recentlyCreated: recent.data,
      expiringSoon,
    };
  }

  /**
   * Registrar acceso al tenant
   */
  async recordAccess(id: string): Promise<void> {
    await this.repository.updateLastAccess(id);
  }

  // ============================================
  // MÉTODOS PRIVADOS
  // ============================================

  /**
   * Generar slug desde nombre
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 30);
  }

  /**
   * Generar contraseña temporal
   */
  private generateTemporaryPassword(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    let password = "";
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}

// Instancia singleton
let tenantServiceInstance: TenantService | null = null;

export function getTenantService(): TenantService {
  if (!tenantServiceInstance) {
    tenantServiceInstance = new TenantService();
  }
  return tenantServiceInstance;
}

export default TenantService;
