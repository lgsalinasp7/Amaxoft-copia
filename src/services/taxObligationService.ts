import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export interface TaxObligation {
  id: string;
  code: string;
  name: string;
  nameEs: string | null;
  description: string | null;
  isActive: boolean;
}

/**
 * Servicio para manejar códigos de obligaciones tributarias
 * Optimizado con índices para consultas rápidas
 */
export class TaxObligationService {
  /**
   * Obtener todas las obligaciones tributarias activas
   */
  static async getObligations(): Promise<TaxObligation[]> {
    try {
      const obligations = await (prisma as any).taxObligation.findMany({
        where: {
          isActive: true,
        },
        orderBy: {
          code: "asc",
        },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          description: true,
          isActive: true,
        },
      });

      return obligations.map((o: Record<string, unknown>) => ({
        id: o.id as string,
        code: o.code as string,
        name: o.name as string,
        nameEs: o.nameEs as string | null,
        description: o.description as string | null,
        isActive: o.isActive as boolean,
      }));
    } catch (error) {
      logger.error({ error }, "Error fetching tax obligations");
      throw error;
    }
  }

  /**
   * Obtener obligación por ID
   */
  static async getObligationById(id: string): Promise<TaxObligation | null> {
    try {
      const obligation = await (prisma as any).taxObligation.findUnique({
        where: { id },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          description: true,
          isActive: true,
        },
      });

      if (!obligation) return null;

      return {
        id: obligation.id,
        code: obligation.code,
        name: obligation.name,
        nameEs: obligation.nameEs,
        description: obligation.description,
        isActive: obligation.isActive,
      };
    } catch (error) {
      logger.error({ error, id }, "Error fetching tax obligation by ID");
      throw error;
    }
  }

  /**
   * Buscar obligaciones por texto (búsqueda en código y nombre)
   */
  static async searchObligations(query: string): Promise<TaxObligation[]> {
    try {
      const obligations = await (prisma as any).taxObligation.findMany({
        where: {
          isActive: true,
          OR: [
            { code: { contains: query, mode: "insensitive" } },
            { name: { contains: query, mode: "insensitive" } },
            { nameEs: { contains: query, mode: "insensitive" } },
          ],
        },
        orderBy: {
          code: "asc",
        },
        take: 50, // Limitar resultados
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          description: true,
          isActive: true,
        },
      });

      return obligations.map((o: Record<string, unknown>) => ({
        id: o.id as string,
        code: o.code as string,
        name: o.name as string,
        nameEs: o.nameEs as string | null,
        description: o.description as string | null,
        isActive: o.isActive as boolean,
      }));
    } catch (error) {
      logger.error({ error, query }, "Error searching tax obligations");
      throw error;
    }
  }
}

export const taxObligationService = new TaxObligationService();
