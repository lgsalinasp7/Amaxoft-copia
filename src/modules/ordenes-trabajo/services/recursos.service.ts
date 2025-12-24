/**
 * Servicio de gestión de recursos humanos y materiales
 *
 * NOTA: Este servicio es un STUB mientras se implementa el tenant schema completo.
 * Los métodos retornan datos mock por ahora.
 */

import type { TenantPrismaClient } from "@/infrastructure/database";
import type { RecursoHumano, RecursoMaterial, AsignacionRecurso } from "../types";

export class RecursosService {
  private db: unknown;

  constructor(prisma: TenantPrismaClient) {
    this.db = prisma;
  }

  // =====================
  // RECURSOS HUMANOS
  // =====================

  /**
   * Lista todos los recursos humanos del tenant
   */
  async listarRecursosHumanos(): Promise<RecursoHumano[]> {
    // TODO: Implementar cuando el tenant schema esté generado
    return [];
  }

  /**
   * Obtiene un recurso humano por ID
   */
  async obtenerRecursoHumano(id: string): Promise<RecursoHumano | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Crea un nuevo recurso humano
   */
  async crearRecursoHumano(data: {
    nombre: string;
    email?: string;
    telefono?: string;
    cargo?: string;
    horasSemanales: number;
    costoHora?: number;
  }): Promise<RecursoHumano> {
    // TODO: Implementar cuando el tenant schema esté generado
    const now = new Date();
    return {
      id: `recurso-${Date.now()}`,
      nombre: data.nombre,
      email: data.email,
      telefono: data.telefono,
      cargo: data.cargo,
      horasSemanales: data.horasSemanales,
      costoHora: data.costoHora,
      activo: true,
      createdAt: now,
      updatedAt: now,
    };
  }

  /**
   * Actualiza un recurso humano
   */
  async actualizarRecursoHumano(
    id: string,
    data: Partial<{
      nombre: string;
      email: string;
      telefono: string;
      cargo: string;
      horasSemanales: number;
      costoHora: number;
      activo: boolean;
    }>
  ): Promise<RecursoHumano | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  // =====================
  // RECURSOS MATERIALES
  // =====================

  /**
   * Lista todos los recursos materiales del tenant
   */
  async listarRecursosMateriales(): Promise<RecursoMaterial[]> {
    // TODO: Implementar cuando el tenant schema esté generado
    return [];
  }

  /**
   * Obtiene un recurso material por ID
   */
  async obtenerRecursoMaterial(id: string): Promise<RecursoMaterial | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Crea un nuevo recurso material
   */
  async crearRecursoMaterial(data: {
    nombre: string;
    descripcion?: string;
    codigo?: string;
    cantidad: number;
    unidadMedida: string;
    cantidadMinima: number;
    costoUnitario?: number;
    categoria?: string;
  }): Promise<RecursoMaterial> {
    // TODO: Implementar cuando el tenant schema esté generado
    const now = new Date();
    return {
      id: `material-${Date.now()}`,
      nombre: data.nombre,
      descripcion: data.descripcion,
      codigo: data.codigo,
      cantidad: data.cantidad,
      unidadMedida: data.unidadMedida,
      cantidadMinima: data.cantidadMinima,
      stock: data.cantidad,
      costoUnitario: data.costoUnitario,
      categoria: data.categoria,
      activo: true,
      createdAt: now,
      updatedAt: now,
    };
  }

  /**
   * Actualiza un recurso material
   */
  async actualizarRecursoMaterial(
    id: string,
    data: Partial<{
      nombre: string;
      descripcion: string;
      cantidad: number;
      cantidadMinima: number;
      costoUnitario: number;
      activo: boolean;
    }>
  ): Promise<RecursoMaterial | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  // =====================
  // ASIGNACIONES
  // =====================

  /**
   * Asigna un recurso a una orden o actividad
   */
  async asignarRecurso(data: {
    ordenTrabajoId: string;
    actividadId?: string;
    tipoRecurso: "HUMANO" | "MATERIAL";
    recursoId: string;
    rol?: string;
    horasAsignadas?: number;
    cantidadAsignada?: number;
  }): Promise<AsignacionRecurso> {
    // TODO: Implementar cuando el tenant schema esté generado
    const now = new Date();
    return {
      id: `asignacion-${Date.now()}`,
      ordenTrabajoId: data.ordenTrabajoId,
      actividadId: data.actividadId,
      tipoRecurso: data.tipoRecurso,
      recursoId: data.recursoId,
      rol: data.rol as AsignacionRecurso["rol"],
      horasAsignadas: data.horasAsignadas,
      cantidadAsignada: data.cantidadAsignada,
      createdAt: now,
      updatedAt: now,
    };
  }

  /**
   * Lista asignaciones por orden
   */
  async listarAsignacionesPorOrden(ordenId: string): Promise<AsignacionRecurso[]> {
    // TODO: Implementar cuando el tenant schema esté generado
    return [];
  }

  /**
   * Elimina una asignación
   */
  async eliminarAsignacion(asignacionId: string): Promise<boolean> {
    // TODO: Implementar cuando el tenant schema esté generado
    return false;
  }
}

export default RecursosService;
