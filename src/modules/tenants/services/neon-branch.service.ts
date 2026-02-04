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
  appType?: string; // Tipo de app para seleccionar el schema correcto
  schemaPath?: string; // Ruta al schema personalizado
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
    const { tenantId, tenantSlug, appType = "gestion-adm", schemaPath } = params;

    // Nombre del branch: tenant_[slug]_[id-corto]
    const branchName = `tenant_${tenantSlug}_${tenantId.slice(0, 8)}`;

    try {
      // Crear branch en Neon
      const result = await this.neonApi.createBranch(branchName);

      // Ejecutar migraciones en el nuevo branch con el schema correcto
      await this.runMigrations(result.connectionUrl, appType, schemaPath);

      return {
        branchId: result.branchId,
        branchName: result.branchName,
        connectionUrl: result.connectionUrl,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error), tenantSlug, appType },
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
   * Obtener la ruta del schema según el tipo de app
   */
  private getSchemaPath(appType: string, customSchemaPath?: string): string {
    // Si se proporciona una ruta personalizada, usarla
    if (customSchemaPath) {
      return customSchemaPath;
    }

    // Mapeo de appType a schema
    const schemaMap: Record<string, string> = {
      // Productos legacy
      "gestion-adm": "prisma/tenant-schemas/gestion-adm.prisma",
      reservas: "prisma/tenant-schemas/reservas.prisma",
      pos: "prisma/tenant-schemas/pos.prisma",
      // Nuevos productos separados
      "adm-gerencial": "prisma/tenant-schemas/adm-gerencial.prisma",
      "adm-proyectos": "prisma/tenant-schemas/adm-proyectos.prisma",
      "adm-reservas": "prisma/tenant-schemas/adm-reservas.prisma",
    };

    return schemaMap[appType] || "prisma/tenant-schema.prisma";
  }

  /**
   * Ejecutar migraciones en un branch nuevo
   *
   * Selecciona el schema correcto según el tipo de aplicación
   * y ejecuta las migraciones correspondientes.
   */
  private async runMigrations(
    connectionUrl: string,
    appType: string = "gestion-adm",
    customSchemaPath?: string
  ): Promise<void> {
    const schemaPath = this.getSchemaPath(appType, customSchemaPath);
    const host = connectionUrl.split("@")[1]?.split("/")[0] || "unknown";

    logger.info(
      { host, appType, schemaPath },
      "Ejecutando migraciones en branch con schema específico"
    );

    // TODO: Implementar ejecución de migraciones
    // En producción, deberíamos ejecutar:
    // npx prisma migrate deploy --schema=${schemaPath}
    //
    // Ejemplo de implementación futura:
    // const { execSync } = require('child_process');
    // execSync(`DATABASE_URL="${connectionUrl}" npx prisma migrate deploy --schema=${schemaPath}`);
  }

  /**
   * Crear branch en modo simulación (para desarrollo sin Neon API)
   */
  async createBranchSimulated(params: CreateBranchParams): Promise<NeonBranchResponse> {
    const { tenantId, tenantSlug, appType = "gestion-adm" } = params;

    // Simular creación de branch
    const branchName = `tenant_${tenantSlug}_${tenantId.slice(0, 8)}`;
    const simulatedBranchId = `br_sim_${Date.now()}`;

    // En modo simulado, usamos la misma URL de la BD principal
    const connectionUrl = process.env.DATABASE_URL || "";

    logger.info(
      { branchName, appType, simulatedBranchId },
      "Branch simulado creado para desarrollo"
    );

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
