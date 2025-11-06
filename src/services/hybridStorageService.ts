/**
 * Servicio de Almacenamiento Híbrido para Cotizaciones
 *
 * Características:
 * - Almacenamiento independiente por membresía
 * - Persistencia en LocalStorage
 * - Limpieza automática de datos antiguos (24 horas)
 * - Recuperación de datos entre sesiones
 */

export interface SavedQuotationData {
  membershipId: string;
  selectedProducts: any[];
  selectedContractPlan: any | null;
  clientData: any | null;
  timestamp: number;
  sessionId: string;
}

export interface MembershipQuotationState {
  [membershipId: string]: SavedQuotationData;
}

class HybridStorageService {
  private readonly STORAGE_PREFIX = "quotation_";
  private readonly MAX_AGE_HOURS = 24;
  private readonly SESSION_ID = this.generateSessionId();

  /**
   * Generar ID único de sesión
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Obtener clave de almacenamiento para una membresía
   */
  private getStorageKey(membershipId: string): string {
    return `${this.STORAGE_PREFIX}${membershipId}`;
  }

  /**
   * Guardar datos de cotización para una membresía específica
   */
  saveMembershipData(membershipId: string, data: Partial<SavedQuotationData>): void {
    try {
      const existingData = this.getMembershipData(membershipId);

      const updatedData: SavedQuotationData = {
        membershipId,
        selectedProducts: data.selectedProducts || existingData?.selectedProducts || [],
        selectedContractPlan:
          data.selectedContractPlan || existingData?.selectedContractPlan || null,
        clientData: data.clientData || existingData?.clientData || null,
        timestamp: Date.now(),
        sessionId: this.SESSION_ID,
      };

      const storageKey = this.getStorageKey(membershipId);
      localStorage.setItem(storageKey, JSON.stringify(updatedData));

      // Logs solo en desarrollo para debugging del cliente
      if (process.env.NODE_ENV === "development") {
        console.log(`[HYBRID_STORAGE] Datos guardados para membresía ${membershipId}:`, {
          products: updatedData.selectedProducts.length,
          plan: !!updatedData.selectedContractPlan,
          client: !!updatedData.clientData,
        });
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[HYBRID_STORAGE] Error saving data:", error);
      }
      // En producción, los errores de localStorage se ignoran silenciosamente
    }
  }

  /**
   * Obtener datos de cotización para una membresía específica
   */
  getMembershipData(membershipId: string): SavedQuotationData | null {
    try {
      const storageKey = this.getStorageKey(membershipId);
      const storedData = localStorage.getItem(storageKey);

      if (!storedData) {
        return null;
      }

      const data: SavedQuotationData = JSON.parse(storedData);

      // Verificar si los datos no han expirado
      const isExpired = this.isDataExpired(data.timestamp);
      if (isExpired) {
        this.clearMembershipData(membershipId);
        return null;
      }

      if (process.env.NODE_ENV === "development") {
        console.log(`[HYBRID_STORAGE] Datos recuperados para membresía ${membershipId}:`, {
          products: data.selectedProducts.length,
          plan: !!data.selectedContractPlan,
          client: !!data.clientData,
          age: this.getDataAge(data.timestamp),
        });
      }

      return data;
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[HYBRID_STORAGE] Error getting data:", error);
      }
      return null;
    }
  }

  /**
   * Limpiar datos de una membresía específica
   */
  clearMembershipData(membershipId: string): void {
    try {
      const storageKey = this.getStorageKey(membershipId);
      localStorage.removeItem(storageKey);
      if (process.env.NODE_ENV === "development") {
        console.log(`[HYBRID_STORAGE] Data cleared for membership ${membershipId}`);
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[HYBRID_STORAGE] Error clearing data:", error);
      }
    }
  }

  /**
   * Limpiar todos los datos de cotizaciones
   */
  clearAllQuotationData(): void {
    try {
      const keys = Object.keys(localStorage);
      const quotationKeys = keys.filter((key) => key.startsWith(this.STORAGE_PREFIX));

      quotationKeys.forEach((key) => {
        localStorage.removeItem(key);
      });

      if (process.env.NODE_ENV === "development") {
        console.log(`[HYBRID_STORAGE] All quotation data cleared (${quotationKeys.length} items)`);
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[HYBRID_STORAGE] Error clearing all data:", error);
      }
    }
  }

  /**
   * Limpieza automática de datos antiguos
   */
  cleanupExpiredData(): void {
    try {
      const keys = Object.keys(localStorage);
      const quotationKeys = keys.filter((key) => key.startsWith(this.STORAGE_PREFIX));
      let cleanedCount = 0;

      quotationKeys.forEach((key) => {
        try {
          const data = JSON.parse(localStorage.getItem(key) || "{}");
          if (this.isDataExpired(data.timestamp)) {
            localStorage.removeItem(key);
            cleanedCount++;
          }
        } catch (error) {
          // Si hay error parseando, eliminar la clave
          localStorage.removeItem(key);
          cleanedCount++;
        }
      });

      if (cleanedCount > 0 && process.env.NODE_ENV === "development") {
        console.log(`[HYBRID_STORAGE] Automatic cleanup completed: ${cleanedCount} items removed`);
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[HYBRID_STORAGE] Error in automatic cleanup:", error);
      }
    }
  }

  /**
   * Verificar si los datos han expirado
   */
  private isDataExpired(timestamp: number): boolean {
    const now = Date.now();
    const maxAge = this.MAX_AGE_HOURS * 60 * 60 * 1000; // Convertir horas a milisegundos
    return now - timestamp > maxAge;
  }

  /**
   * Obtener edad de los datos en horas
   */
  private getDataAge(timestamp: number): string {
    const now = Date.now();
    const ageHours = Math.floor((now - timestamp) / (1000 * 60 * 60));
    return `${ageHours}h`;
  }

  /**
   * Obtener estadísticas de almacenamiento
   */
  getStorageStats(): {
    totalMemberships: number;
    expiredMemberships: number;
    totalSize: number;
  } {
    try {
      const keys = Object.keys(localStorage);
      const quotationKeys = keys.filter((key) => key.startsWith(this.STORAGE_PREFIX));

      let expiredCount = 0;
      let totalSize = 0;

      quotationKeys.forEach((key) => {
        try {
          const data = JSON.parse(localStorage.getItem(key) || "{}");
          totalSize += JSON.stringify(data).length;

          if (this.isDataExpired(data.timestamp)) {
            expiredCount++;
          }
        } catch (error) {
          // Ignorar errores de parsing
        }
      });

      return {
        totalMemberships: quotationKeys.length,
        expiredMemberships: expiredCount,
        totalSize: Math.round(totalSize / 1024), // KB
      };
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[HYBRID_STORAGE] Error getting statistics:", error);
      }
      return { totalMemberships: 0, expiredMemberships: 0, totalSize: 0 };
    }
  }

  /**
   * Exportar todos los datos (para debugging)
   */
  exportAllData(): MembershipQuotationState {
    try {
      const keys = Object.keys(localStorage);
      const quotationKeys = keys.filter((key) => key.startsWith(this.STORAGE_PREFIX));
      const allData: MembershipQuotationState = {};

      quotationKeys.forEach((key) => {
        try {
          const membershipId = key.replace(this.STORAGE_PREFIX, "");
          const data = JSON.parse(localStorage.getItem(key) || "{}");
          allData[membershipId] = data;
        } catch (error) {
          // Ignorar errores de parsing
        }
      });

      return allData;
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[HYBRID_STORAGE] Error exporting data:", error);
      }
      return {};
    }
  }
}

// Instancia singleton
export const hybridStorageService = new HybridStorageService();

// Limpieza automática al inicializar
if (typeof window !== "undefined") {
  // Ejecutar limpieza automática al cargar la página
  hybridStorageService.cleanupExpiredData();

  // Limpieza periódica cada 30 minutos
  setInterval(
    () => {
      hybridStorageService.cleanupExpiredData();
    },
    30 * 60 * 1000
  );
}
