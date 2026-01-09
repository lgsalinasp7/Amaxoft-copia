/**
 * Repository para Lecciones Aprendidas
 */

import type { PaginatedResult } from "../types/proyecto.types";

// Tipos locales
export interface LeccionAprendida {
  id: string;
  proyectoId: string;
  titulo: string;
  descripcion: string;
  tipo: TipoLeccion;
  area: AreaLeccion;
  impacto: ImpactoLeccion;
  situacion?: string | null;
  accionTomada?: string | null;
  resultado?: string | null;
  recomendacion?: string | null;
  etiquetas: string[];
  autorId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export enum TipoLeccion {
  EXITO = "EXITO",
  FRACASO = "FRACASO",
  MEJORA = "MEJORA",
  BUENA_PRACTICA = "BUENA_PRACTICA",
  RIESGO = "RIESGO",
}

export enum AreaLeccion {
  GENERAL = "GENERAL",
  PLANIFICACION = "PLANIFICACION",
  EJECUCION = "EJECUCION",
  COMUNICACION = "COMUNICACION",
  CALIDAD = "CALIDAD",
  RIESGOS = "RIESGOS",
  RECURSOS = "RECURSOS",
  TECNOLOGIA = "TECNOLOGIA",
}

export enum ImpactoLeccion {
  BAJO = "BAJO",
  MEDIO = "MEDIO",
  ALTO = "ALTO",
}

export interface CreateLeccionDTO {
  proyectoId: string;
  titulo: string;
  descripcion: string;
  tipo?: TipoLeccion;
  area?: AreaLeccion;
  impacto?: ImpactoLeccion;
  situacion?: string;
  accionTomada?: string;
  resultado?: string;
  recomendacion?: string;
  etiquetas?: string[];
  autorId?: string;
}

export interface UpdateLeccionDTO {
  titulo?: string;
  descripcion?: string;
  tipo?: TipoLeccion;
  area?: AreaLeccion;
  impacto?: ImpactoLeccion;
  situacion?: string;
  accionTomada?: string;
  resultado?: string;
  recomendacion?: string;
  etiquetas?: string[];
}

export interface LeccionFilters {
  proyectoId?: string;
  tipo?: TipoLeccion;
  area?: AreaLeccion;
  impacto?: ImpactoLeccion;
  etiqueta?: string;
  search?: string;
  page?: number;
  limit?: number;
}

type TenantPrismaClient = any;

export class LeccionesRepository {
  private prisma: TenantPrismaClient;

  constructor(prismaClient: TenantPrismaClient) {
    this.prisma = prismaClient;
  }

  // ============================================
  // CRUD
  // ============================================

  /**
   * Crear lección aprendida
   */
  async create(data: CreateLeccionDTO): Promise<LeccionAprendida> {
    return this.prisma.leccionAprendida.create({
      data: {
        ...data,
        tipo: data.tipo || "MEJORA",
        area: data.area || "GENERAL",
        impacto: data.impacto || "MEDIO",
        etiquetas: data.etiquetas || [],
      },
    });
  }

  /**
   * Obtener por ID
   */
  async findById(id: string): Promise<LeccionAprendida | null> {
    return this.prisma.leccionAprendida.findUnique({
      where: { id },
    });
  }

  /**
   * Actualizar
   */
  async update(id: string, data: UpdateLeccionDTO): Promise<LeccionAprendida> {
    return this.prisma.leccionAprendida.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Eliminar
   */
  async delete(id: string): Promise<void> {
    await this.prisma.leccionAprendida.delete({
      where: { id },
    });
  }

  // ============================================
  // CONSULTAS
  // ============================================

  /**
   * Listar lecciones con filtros
   */
  async findMany(filters: LeccionFilters = {}): Promise<PaginatedResult<LeccionAprendida>> {
    const { proyectoId, tipo, area, impacto, etiqueta, search, page = 1, limit = 20 } = filters;

    const where: any = {};

    if (proyectoId) where.proyectoId = proyectoId;
    if (tipo) where.tipo = tipo;
    if (area) where.area = area;
    if (impacto) where.impacto = impacto;
    if (etiqueta) where.etiquetas = { has: etiqueta };
    if (search) {
      where.OR = [
        { titulo: { contains: search, mode: "insensitive" } },
        { descripcion: { contains: search, mode: "insensitive" } },
        { situacion: { contains: search, mode: "insensitive" } },
        { recomendacion: { contains: search, mode: "insensitive" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [lecciones, total] = await Promise.all([
      this.prisma.leccionAprendida.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.leccionAprendida.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: lecciones,
      total,
      page,
      pageSize: limit,
      totalPages,
      hasMore: page < totalPages,
    };
  }

  /**
   * Obtener lecciones de un proyecto
   */
  async findByProyecto(proyectoId: string): Promise<LeccionAprendida[]> {
    return this.prisma.leccionAprendida.findMany({
      where: { proyectoId },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Buscar lecciones similares (para sugerencias)
   */
  async findSimilares(etiquetas: string[], excludeId?: string): Promise<LeccionAprendida[]> {
    if (etiquetas.length === 0) return [];

    return this.prisma.leccionAprendida.findMany({
      where: {
        etiquetas: { hasSome: etiquetas },
        id: excludeId ? { not: excludeId } : undefined,
      },
      take: 5,
      orderBy: { createdAt: "desc" },
    });
  }

  // ============================================
  // ESTADÍSTICAS
  // ============================================

  /**
   * Obtener estadísticas de lecciones
   */
  async getStats(proyectoId?: string): Promise<{
    total: number;
    porTipo: Record<string, number>;
    porArea: Record<string, number>;
    porImpacto: Record<string, number>;
    etiquetasMasUsadas: { etiqueta: string; count: number }[];
  }> {
    const where = proyectoId ? { proyectoId } : {};

    const [total, porTipo, porArea, porImpacto, lecciones] = await Promise.all([
      this.prisma.leccionAprendida.count({ where }),
      this.prisma.leccionAprendida.groupBy({
        by: ["tipo"],
        where,
        _count: { tipo: true },
      }),
      this.prisma.leccionAprendida.groupBy({
        by: ["area"],
        where,
        _count: { area: true },
      }),
      this.prisma.leccionAprendida.groupBy({
        by: ["impacto"],
        where,
        _count: { impacto: true },
      }),
      this.prisma.leccionAprendida.findMany({
        where,
        select: { etiquetas: true },
      }),
    ]);

    // Contar etiquetas
    const etiquetaCount: Record<string, number> = {};
    lecciones.forEach((l: any) => {
      l.etiquetas.forEach((et: string) => {
        etiquetaCount[et] = (etiquetaCount[et] || 0) + 1;
      });
    });

    const etiquetasMasUsadas = Object.entries(etiquetaCount)
      .map(([etiqueta, count]) => ({ etiqueta, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      total,
      porTipo: porTipo.reduce(
        (acc: any, item: any) => {
          acc[item.tipo] = item._count.tipo;
          return acc;
        },
        {} as Record<string, number>
      ),
      porArea: porArea.reduce(
        (acc: any, item: any) => {
          acc[item.area] = item._count.area;
          return acc;
        },
        {} as Record<string, number>
      ),
      porImpacto: porImpacto.reduce(
        (acc: any, item: any) => {
          acc[item.impacto] = item._count.impacto;
          return acc;
        },
        {} as Record<string, number>
      ),
      etiquetasMasUsadas,
    };
  }

  /**
   * Obtener todas las etiquetas usadas
   */
  async getEtiquetasDisponibles(): Promise<string[]> {
    const lecciones = await this.prisma.leccionAprendida.findMany({
      select: { etiquetas: true },
    });

    const etiquetas = new Set<string>();
    lecciones.forEach((l: any) => {
      l.etiquetas.forEach((et: string) => etiquetas.add(et));
    });

    return Array.from(etiquetas).sort();
  }
}
