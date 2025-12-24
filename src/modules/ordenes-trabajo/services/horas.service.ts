/**
 * Servicio de registro de horas trabajadas
 *
 * NOTA: Este servicio es un STUB mientras se implementa el tenant schema completo.
 * Los métodos retornan datos mock por ahora.
 */

import type { TenantPrismaClient } from "@/infrastructure/database";

export interface RegistroHoras {
  id: string;
  actividadId: string;
  actividadNombre?: string;
  recursoHumanoId: string;
  recursoNombre?: string;
  horasRegistradas: number;
  fecha: Date;
  notas?: string;
  costoCalculado: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResumenHorasUsuario {
  usuarioId: string;
  nombre: string;
  horasTotales: number;
  costoTotal: number;
  horasPorActividad: {
    actividadId: string;
    actividadNombre: string;
    horas: number;
  }[];
}

export interface ResumenHorasOrden {
  ordenId: string;
  ordenNombre: string;
  horasEstimadas: number;
  horasTrabajadas: number;
  costoEstimado: number;
  costoReal: number;
  diferencia: number;
  porcentajeAvance: number;
}

export class HorasService {
  private db: unknown;

  constructor(prisma: TenantPrismaClient) {
    this.db = prisma;
  }

  /**
   * Registra horas trabajadas
   */
  async registrarHoras(data: {
    actividadId: string;
    recursoHumanoId: string;
    horas: number;
    fecha: Date;
    notas?: string;
  }): Promise<RegistroHoras> {
    // TODO: Implementar cuando el tenant schema esté generado
    return {
      id: `registro-${Date.now()}`,
      actividadId: data.actividadId,
      recursoHumanoId: data.recursoHumanoId,
      horasRegistradas: data.horas,
      fecha: data.fecha,
      notas: data.notas,
      costoCalculado: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * Lista registros de horas por actividad
   */
  async listarPorActividad(actividadId: string): Promise<RegistroHoras[]> {
    // TODO: Implementar cuando el tenant schema esté generado
    return [];
  }

  /**
   * Lista registros de horas por usuario
   */
  async listarPorUsuario(usuarioId: string): Promise<RegistroHoras[]> {
    // TODO: Implementar cuando el tenant schema esté generado
    return [];
  }

  /**
   * Obtiene resumen de horas por usuario
   */
  async resumenPorUsuario(usuarioId: string): Promise<ResumenHorasUsuario | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Obtiene resumen de horas por orden
   */
  async resumenPorOrden(ordenId: string): Promise<ResumenHorasOrden | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Actualiza un registro de horas
   */
  async actualizarRegistro(
    registroId: string,
    data: Partial<{ horas: number; notas: string }>
  ): Promise<RegistroHoras | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Elimina un registro de horas
   */
  async eliminarRegistro(registroId: string): Promise<boolean> {
    // TODO: Implementar cuando el tenant schema esté generado
    return false;
  }
}

export default HorasService;
