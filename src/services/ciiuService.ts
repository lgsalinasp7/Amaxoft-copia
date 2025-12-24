import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export interface CiiuSection {
  id: string;
  code: string;
  name: string;
  nameEs: string | null;
  isActive: boolean;
}

export interface CiiuCode {
  id: string;
  code: string;
  name: string;
  nameEs: string | null;
  description: string | null;
  sectionId: string;
  isActive: boolean;
}

/**
 * Servicio para manejar datos de CIIU (Clasificación Industrial Internacional Uniforme)
 * Optimizado con índices para consultas rápidas
 */
export class CiiuService {
  /**
   * Obtener todas las secciones CIIU activas (A-U)
   */
  static async getSections(): Promise<CiiuSection[]> {
    try {
      const sections = await (prisma as any).ciiuSection.findMany({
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
          isActive: true,
        },
      });

      return sections.map((s: any) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        nameEs: s.nameEs,
        isActive: s.isActive,
      }));
    } catch (error) {
      logger.error({ error }, "Error fetching CIIU sections");
      throw error;
    }
  }

  /**
   * Obtener códigos CIIU por sección
   * Optimizado con índice compuesto [sectionId, isActive]
   */
  static async getCodesBySection(sectionId: string): Promise<CiiuCode[]> {
    try {
      const codes = await (prisma as any).ciiuCode.findMany({
        where: {
          sectionId,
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
          sectionId: true,
          isActive: true,
        },
      });

      return codes.map((c: any) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        nameEs: c.nameEs,
        description: c.description,
        sectionId: c.sectionId,
        isActive: c.isActive,
      }));
    } catch (error) {
      logger.error({ error, sectionId }, "Error fetching CIIU codes by section");
      throw error;
    }
  }

  /**
   * Obtener código CIIU por ID
   */
  static async getCodeById(id: string): Promise<CiiuCode | null> {
    try {
      const code = await (prisma as any).ciiuCode.findUnique({
        where: { id },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          description: true,
          sectionId: true,
          isActive: true,
        },
      });

      if (!code) return null;

      return {
        id: code.id,
        code: code.code,
        name: code.name,
        nameEs: code.nameEs,
        description: code.description,
        sectionId: code.sectionId,
        isActive: code.isActive,
      };
    } catch (error) {
      logger.error({ error, id }, "Error fetching CIIU code by ID");
      throw error;
    }
  }

  /**
   * Buscar códigos CIIU por texto (búsqueda en nombre y código)
   */
  static async searchCodes(query: string, sectionId?: string): Promise<CiiuCode[]> {
    try {
      const codes = await (prisma as any).ciiuCode.findMany({
        where: {
          isActive: true,
          sectionId: sectionId ? sectionId : undefined,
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
          sectionId: true,
          isActive: true,
        },
      });

      return codes.map((c: any) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        nameEs: c.nameEs,
        description: c.description,
        sectionId: c.sectionId,
        isActive: c.isActive,
      }));
    } catch (error) {
      logger.error({ error, query, sectionId }, "Error searching CIIU codes");
      throw error;
    }
  }

  /**
   * Obtener TODOS los códigos CIIU activos (sin filtrar por sección)
   * Para uso en selectores independientes
   */
  static async getAllCodes(): Promise<CiiuCode[]> {
    try {
      const codes = await (prisma as any).ciiuCode.findMany({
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
          sectionId: true,
          isActive: true,
        },
      });

      return codes.map((c: any) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        nameEs: c.nameEs,
        description: c.description,
        sectionId: c.sectionId,
        isActive: c.isActive,
      }));
    } catch (error) {
      logger.error({ error }, "Error fetching all CIIU codes");
      throw error;
    }
  }
}

export const ciiuService = new CiiuService();
