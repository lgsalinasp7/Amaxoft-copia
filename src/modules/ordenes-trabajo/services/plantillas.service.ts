/**
 * Servicio de plantillas reutilizables para órdenes de trabajo
 *
 * NOTA: Este servicio es un STUB mientras se implementa el tenant schema completo.
 * Los métodos retornan datos mock por ahora.
 */

import type { TenantPrismaClient } from "@/infrastructure/database";

export interface Plantilla {
  id: string;
  nombre: string;
  descripcion?: string;
  tipo: string;
  esPublica: boolean;
  propietarioId?: string;
  propietarioNombre?: string;
  actividades: PlantillaActividad[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PlantillaActividad {
  id: string;
  plantillaId: string;
  nombre: string;
  descripcion?: string;
  duracionDias?: number;
  orden: number;
}

export interface CrearPlantillaDTO {
  nombre: string;
  descripcion?: string;
  tipo: string;
  esPublica?: boolean;
  actividades?: {
    nombre: string;
    descripcion?: string;
    duracionDias?: number;
    orden?: number;
  }[];
}

export class PlantillasService {
  private db: unknown;

  constructor(prisma: TenantPrismaClient) {
    this.db = prisma;
  }

  /**
   * Lista todas las plantillas
   */
  async listar(): Promise<Plantilla[]> {
    // TODO: Implementar cuando el tenant schema esté generado
    return [];
  }

  /**
   * Obtiene una plantilla por ID
   */
  async obtenerPorId(plantillaId: string): Promise<Plantilla | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Crea una nueva plantilla
   */
  async crear(data: CrearPlantillaDTO, propietarioId: string): Promise<Plantilla> {
    // TODO: Implementar cuando el tenant schema esté generado
    const now = new Date();
    return {
      id: `plantilla-${Date.now()}`,
      nombre: data.nombre,
      descripcion: data.descripcion,
      tipo: data.tipo,
      esPublica: data.esPublica || false,
      propietarioId,
      actividades: [],
      createdAt: now,
      updatedAt: now,
    };
  }

  /**
   * Actualiza una plantilla
   */
  async actualizar(
    plantillaId: string,
    data: Partial<CrearPlantillaDTO>
  ): Promise<Plantilla | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Elimina una plantilla
   */
  async eliminar(plantillaId: string): Promise<boolean> {
    // TODO: Implementar cuando el tenant schema esté generado
    return false;
  }

  /**
   * Duplica una plantilla
   */
  async duplicar(
    plantillaId: string,
    nuevoNombre: string,
    propietarioId: string
  ): Promise<Plantilla | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Crea una orden de trabajo a partir de una plantilla
   */
  async crearOrdenDesde(
    plantillaId: string,
    datosOrden: {
      nombre: string;
      descripcion?: string;
      fechaInicio: Date;
      responsableId?: string;
    }
  ): Promise<{ ordenId: string } | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return {
      ordenId: `orden-${Date.now()}`,
    };
  }

  /**
   * Agrega una actividad a una plantilla
   */
  async agregarActividad(
    plantillaId: string,
    actividad: {
      nombre: string;
      descripcion?: string;
      duracionDias?: number;
    }
  ): Promise<PlantillaActividad | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Elimina una actividad de una plantilla
   */
  async eliminarActividad(actividadId: string): Promise<boolean> {
    // TODO: Implementar cuando el tenant schema esté generado
    return false;
  }
}

export default PlantillasService;
