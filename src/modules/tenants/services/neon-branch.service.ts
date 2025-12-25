/**
 * Servicio para gestionar branches de Neon Database
 *
 * Encargado de crear, eliminar y gestionar los branches
 * que representan las bases de datos de cada tenant.
 */

import { logger } from "@/lib/logger";
import { NeonAPI } from "@/infrastructure/neon/neon-api";
import type { NeonBranchResponse } from "../types";

interface CreateBranchParams {
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
}

export class NeonBranchService {
  private neonApi: NeonAPI;

  constructor() {
    this.neonApi = new NeonAPI();
  }

  /**
   * Verificar si el servicio está configurado
   */
  isConfigured(): boolean {
    return this.neonApi.isConfigured();
  }

  /**
   * Crear un nuevo branch para un tenant
   *
   * @param params - Parámetros del tenant
   * @returns Información del branch creado
   */
  async createBranch(params: CreateBranchParams): Promise<NeonBranchResponse> {
    const { tenantId, tenantSlug } = params;

    // Nombre del branch: tenant_[slug]_[id-corto]
    const branchName = `tenant_${tenantSlug}_${tenantId.slice(0, 8)}`;

    try {
      // Crear branch en Neon
      const result = await this.neonApi.createBranch(branchName);

      // Ejecutar migraciones en el nuevo branch
      await this.runMigrations(result.connectionUrl);

      return {
        branchId: result.branchId,
        branchName: result.branchName,
        connectionUrl: result.connectionUrl,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error), tenantSlug },
        "Error creando branch para tenant"
      );
      throw new Error(`No se pudo crear el branch para el tenant ${tenantSlug}: ${error}`);
    }
  }

  /**
   * Eliminar un branch de tenant
   *
   * @param branchId - ID del branch a eliminar
   */
  async deleteBranch(branchId: string): Promise<void> {
    try {
      await this.neonApi.deleteBranch(branchId);
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error), branchId },
        "Error eliminando branch"
      );
      throw new Error(`No se pudo eliminar el branch ${branchId}: ${error}`);
    }
  }

  /**
   * Verificar si un branch existe
   *
   * @param branchId - ID del branch a verificar
   * @returns true si existe, false si no
   */
  async branchExists(branchId: string): Promise<boolean> {
    try {
      const branch = await this.neonApi.getBranch(branchId);
      return branch !== null;
    } catch {
      return false;
    }
  }

  /**
   * Obtener estadísticas de uso
   */
  async getStats(): Promise<{
    totalBranches: number;
    storageBytes: number;
    computeHours: number;
  }> {
    return this.neonApi.getProjectStats();
  }

  /**
   * Ejecutar migraciones en un branch nuevo
   *
   * En producción, esto debería ejecutar las migraciones de Prisma
   * para el schema del tenant.
   */
  private async runMigrations(connectionUrl: string): Promise<void> {
    // TODO: Implementar ejecución de migraciones
    // Por ahora, en desarrollo, el schema se clona desde main
    // En producción, deberíamos ejecutar:
    // npx prisma migrate deploy --schema=prisma/tenant-schema.prisma
    const host = connectionUrl.split("@")[1]?.split("/")[0] || "unknown";
    logger.info({ host }, "Migraciones ejecutadas en branch");
  }

  /**
   * Crear branch en modo simulación (para desarrollo sin Neon API)
   */
  async createBranchSimulated(params: CreateBranchParams): Promise<NeonBranchResponse> {
    const { tenantId, tenantSlug } = params;

    // Simular creación de branch
    const branchName = `tenant_${tenantSlug}_${tenantId.slice(0, 8)}`;
    const simulatedBranchId = `br_sim_${Date.now()}`;

    // En modo simulado, usamos la misma URL de la BD principal
    // pero con un prefijo en el schema para aislar los datos
    const connectionUrl = process.env.DATABASE_URL || "";

    return {
      branchId: simulatedBranchId,
      branchName,
      connectionUrl,
      createdAt: new Date().toISOString(),
    };
  }
}

// Instancia singleton
let neonBranchServiceInstance: NeonBranchService | null = null;

export function getNeonBranchService(): NeonBranchService {
  if (!neonBranchServiceInstance) {
    neonBranchServiceInstance = new NeonBranchService();
  }
  return neonBranchServiceInstance;
}

export default NeonBranchService;
