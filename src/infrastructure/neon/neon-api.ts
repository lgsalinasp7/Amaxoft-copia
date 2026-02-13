/**
 * Wrapper para la API de Neon Database
 *
 * Proporciona métodos para gestionar branches de Neon
 * utilizados en la arquitectura multi-tenant.
 */

interface NeonBranch {
  id: string;
  name: string;
  project_id: string;
  parent_id: string;
  created_at: string;
  updated_at: string;
}

interface NeonEndpoint {
  id: string;
  host: string;
  branch_id: string;
  type: "read_write" | "read_only";
}

interface CreateBranchResponse {
  branch: NeonBranch;
  endpoints: NeonEndpoint[];
}

interface NeonApiError {
  code: string;
  message: string;
}

/**
 * Cliente para la API de Neon
 */
export class NeonAPI {
  private apiKey: string;
  private projectId: string;
  private mainBranchId: string;
  private baseUrl = "https://console.neon.tech/api/v2";

  constructor() {
    this.apiKey = process.env.NEON_API_KEY || "";
    this.projectId = process.env.NEON_PROJECT_ID || "";
    this.mainBranchId = process.env.NEON_MAIN_BRANCH_ID || "";

    if (!this.apiKey) {
      console.warn("NEON_API_KEY no configurada");
    }
    if (!this.projectId) {
      console.warn("NEON_PROJECT_ID no configurado");
    }
    if (!this.mainBranchId) {
      console.warn("NEON_MAIN_BRANCH_ID no configurada");
    }
  }

  /**
   * Headers comunes para requests
   */
  private get headers(): HeadersInit {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      "Content-Type": "application/json",
    };
  }

  /**
   * Crear un nuevo branch para un tenant
   */
  async createBranch(branchName: string): Promise<{
    branchId: string;
    branchName: string;
    connectionUrl: string;
  }> {
    console.log(
      `[NeonAPI] Creando branch "${branchName}" en proyecto "${this.projectId}" con padre "${this.mainBranchId || "main"}"`
    );

    const response = await fetch(`${this.baseUrl}/projects/${this.projectId}/branches`, {
      method: "POST",
      headers: this.headers,
      body: JSON.stringify({
        branch: {
          name: branchName,
          parent_id: this.mainBranchId || "main",
        },
        endpoints: [
          {
            type: "read_write",
          },
        ],
      }),
    });

    if (!response.ok) {
      const error: NeonApiError = await response.json();
      throw new Error(`Error creando branch: ${error.message}`);
    }

    const data: CreateBranchResponse = await response.json();
    const connectionUrl = await this.buildConnectionUrl(data.endpoints[0].host);

    return {
      branchId: data.branch.id,
      branchName: data.branch.name,
      connectionUrl,
    };
  }

  /**
   * Eliminar un branch
   */
  async deleteBranch(branchId: string): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}/projects/${this.projectId}/branches/${branchId}`,
      {
        method: "DELETE",
        headers: this.headers,
      }
    );

    if (!response.ok) {
      const error: NeonApiError = await response.json();
      throw new Error(`Error eliminando branch: ${error.message}`);
    }
  }

  /**
   * Obtener información de un branch
   */
  async getBranch(branchId: string): Promise<NeonBranch | null> {
    const response = await fetch(
      `${this.baseUrl}/projects/${this.projectId}/branches/${branchId}`,
      {
        headers: this.headers,
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      const error: NeonApiError = await response.json();
      throw new Error(`Error obteniendo branch: ${error.message}`);
    }

    const data = await response.json();
    return data.branch;
  }

  /**
   * Listar todos los branches del proyecto
   */
  async listBranches(): Promise<NeonBranch[]> {
    const response = await fetch(`${this.baseUrl}/projects/${this.projectId}/branches`, {
      headers: this.headers,
    });

    if (!response.ok) {
      const error: NeonApiError = await response.json();
      throw new Error(`Error listando branches: ${error.message}`);
    }

    const data = await response.json();
    return data.branches;
  }

  /**
   * Construir URL de conexión para un branch
   */
  private async buildConnectionUrl(host: string): Promise<string> {
    // Obtener credenciales del DATABASE_URL principal
    const mainUrl = process.env.DATABASE_URL;
    if (!mainUrl) {
      throw new Error("DATABASE_URL no configurado");
    }

    const url = new URL(mainUrl);
    const username = url.username;
    const password = url.password;
    const database = url.pathname.slice(1) || "neondb";

    return `postgresql://${username}:${password}@${host}/${database}?sslmode=require`;
  }

  /**
   * Obtener estadísticas de uso del proyecto
   */
  async getProjectStats(): Promise<{
    totalBranches: number;
    storageBytes: number;
    computeHours: number;
  }> {
    const branches = await this.listBranches();

    // Por ahora retornamos datos básicos
    // La API de Neon tiene endpoints específicos para métricas
    return {
      totalBranches: branches.length,
      storageBytes: 0, // Requiere endpoint de métricas
      computeHours: 0, // Requiere endpoint de métricas
    };
  }

  /**
   * Verificar si las credenciales están configuradas
   */
  isConfigured(): boolean {
    return Boolean(this.apiKey && this.projectId);
  }
}

// Instancia singleton
let neonApiInstance: NeonAPI | null = null;

export function getNeonAPI(): NeonAPI {
  if (!neonApiInstance) {
    neonApiInstance = new NeonAPI();
  }
  return neonApiInstance;
}

export default NeonAPI;
