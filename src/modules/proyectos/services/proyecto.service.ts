/**
 * Service para Proyectos (Dual: Sencillo/Scrum)
 *
 * Este servicio actúa como facade, detectando automáticamente
 * el modo de gestión del proyecto y delegando al servicio apropiado.
 */

import { ProyectoRepository } from "../repository/proyecto.repository";
import { ProyectoSencilloService } from "./proyecto-sencillo.service";
import { ProyectoScrumService } from "./proyecto-scrum.service";
import type {
  Proyecto,
  CreateProyectoDTO,
  UpdateProyectoDTO,
  ProyectoFilters,
  PaginatedResult,
  ProyectoConRelaciones,
  ProyectoDashboardData,
  MetodoGestionProyecto,
  EstadoProyecto,
} from "../types";

type TenantPrismaClient = any;

export class ProyectoService {
  private repository: ProyectoRepository;
  private sencilloService: ProyectoSencilloService;
  private scrumService: ProyectoScrumService;
  private prisma: TenantPrismaClient;

  constructor(prismaClient: TenantPrismaClient) {
    this.prisma = prismaClient;
    this.repository = new ProyectoRepository(prismaClient);
    this.sencilloService = new ProyectoSencilloService(prismaClient);
    this.scrumService = new ProyectoScrumService(prismaClient);
  }

  // ============================================
  // CRUD UNIFICADO
  // ============================================

  /**
   * Crear proyecto
   * Delega al servicio apropiado según el modo de gestión
   */
  async crear(data: CreateProyectoDTO): Promise<Proyecto> {
    // Validar datos según modo
    this.validarDatosCreacion(data);

    if (data.metodoGestion === "SCRUM") {
      return this.scrumService.crearProyecto(data);
    } else {
      return this.sencilloService.crearProyecto(data);
    }
  }

  /**
   * Obtener proyecto por ID
   */
  async obtener(id: string): Promise<Proyecto | null> {
    return this.repository.findById(id);
  }

  /**
   * Obtener proyecto con todas las relaciones
   */
  async obtenerConRelaciones(id: string): Promise<ProyectoConRelaciones | null> {
    return this.repository.findByIdWithRelations(id);
  }

  /**
   * Actualizar proyecto
   */
  async actualizar(id: string, data: UpdateProyectoDTO): Promise<Proyecto> {
    const proyecto = await this.repository.findById(id);
    if (!proyecto) {
      throw new Error("Proyecto no encontrado");
    }

    return this.repository.update(id, data);
  }

  /**
   * Eliminar proyecto
   */
  async eliminar(id: string): Promise<void> {
    const proyecto = await this.repository.findById(id);
    if (!proyecto) {
      throw new Error("Proyecto no encontrado");
    }

    // Verificar que no tenga datos asociados importantes
    if (proyecto.estado === "EN_PROGRESO") {
      throw new Error("No se puede eliminar un proyecto en progreso. Cancélelo primero.");
    }

    return this.repository.delete(id);
  }

  // ============================================
  // LISTADOS
  // ============================================

  /**
   * Listar proyectos con filtros
   */
  async listar(filters: ProyectoFilters = {}): Promise<PaginatedResult<Proyecto>> {
    return this.repository.findMany(filters);
  }

  /**
   * Listar proyectos activos
   */
  async listarActivos(): Promise<Proyecto[]> {
    return this.repository.findActivos();
  }

  /**
   * Listar proyectos por modo de gestión
   */
  async listarPorModo(modo: MetodoGestionProyecto): Promise<Proyecto[]> {
    return this.repository.findByMetodo(modo);
  }

  // ============================================
  // DASHBOARD
  // ============================================

  /**
   * Obtener datos del dashboard del proyecto
   * Delega al servicio apropiado según el modo
   */
  async getDashboard(id: string): Promise<ProyectoDashboardData | null> {
    const proyecto = await this.repository.findByIdWithRelations(id);
    if (!proyecto) return null;

    if (proyecto.metodoGestion === "SCRUM") {
      return this.scrumService.getDashboard(id);
    } else {
      return this.sencilloService.getDashboard(id);
    }
  }

  // ============================================
  // CAMBIOS DE ESTADO
  // ============================================

  /**
   * Iniciar proyecto
   */
  async iniciar(id: string): Promise<Proyecto> {
    const proyecto = await this.repository.findById(id);
    if (!proyecto) {
      throw new Error("Proyecto no encontrado");
    }

    if (proyecto.estado !== "PLANIFICACION") {
      throw new Error("Solo se pueden iniciar proyectos en estado de planificación");
    }

    return this.repository.cambiarEstado(id, "EN_PROGRESO" as EstadoProyecto);
  }

  /**
   * Pausar proyecto
   */
  async pausar(id: string): Promise<Proyecto> {
    const proyecto = await this.repository.findById(id);
    if (!proyecto) {
      throw new Error("Proyecto no encontrado");
    }

    if (proyecto.estado !== "EN_PROGRESO") {
      throw new Error("Solo se pueden pausar proyectos en progreso");
    }

    return this.repository.cambiarEstado(id, "EN_PAUSA" as EstadoProyecto);
  }

  /**
   * Reanudar proyecto
   */
  async reanudar(id: string): Promise<Proyecto> {
    const proyecto = await this.repository.findById(id);
    if (!proyecto) {
      throw new Error("Proyecto no encontrado");
    }

    if (proyecto.estado !== "EN_PAUSA") {
      throw new Error("Solo se pueden reanudar proyectos pausados");
    }

    return this.repository.cambiarEstado(id, "EN_PROGRESO" as EstadoProyecto);
  }

  /**
   * Completar proyecto
   */
  async completar(id: string): Promise<Proyecto> {
    const proyecto = await this.repository.findById(id);
    if (!proyecto) {
      throw new Error("Proyecto no encontrado");
    }

    if (proyecto.estado === "COMPLETADO" || proyecto.estado === "CANCELADO") {
      throw new Error("El proyecto ya está cerrado");
    }

    // Verificar que todas las tareas estén completadas
    // (implementación varía según el modo)

    return this.repository.cambiarEstado(id, "COMPLETADO" as EstadoProyecto);
  }

  /**
   * Cancelar proyecto
   */
  async cancelar(id: string, motivo?: string): Promise<Proyecto> {
    const proyecto = await this.repository.findById(id);
    if (!proyecto) {
      throw new Error("Proyecto no encontrado");
    }

    if (proyecto.estado === "COMPLETADO" || proyecto.estado === "CANCELADO") {
      throw new Error("El proyecto ya está cerrado");
    }

    // Registrar motivo de cancelación si se proporciona
    if (motivo) {
      await this.repository.update(id, {
        descripcion: `${proyecto.descripcion || ""}\n\n[CANCELADO]: ${motivo}`,
      });
    }

    return this.repository.cambiarEstado(id, "CANCELADO" as EstadoProyecto);
  }

  // ============================================
  // PROGRESO
  // ============================================

  /**
   * Actualizar progreso del proyecto
   */
  async actualizarProgreso(id: string, porcentaje: number): Promise<Proyecto> {
    if (porcentaje < 0 || porcentaje > 100) {
      throw new Error("El porcentaje debe estar entre 0 y 100");
    }

    const proyecto = await this.repository.findById(id);
    if (!proyecto) {
      throw new Error("Proyecto no encontrado");
    }

    return this.repository.actualizarProgreso(id, porcentaje);
  }

  /**
   * Recalcular progreso automáticamente
   * Delega al servicio apropiado según el modo
   */
  async recalcularProgreso(id: string): Promise<number> {
    const proyecto = await this.repository.findById(id);
    if (!proyecto) {
      throw new Error("Proyecto no encontrado");
    }

    if (proyecto.metodoGestion === "SCRUM") {
      return this.scrumService.calcularProgreso(id);
    } else {
      return this.sencilloService.calcularProgreso(id);
    }
  }

  // ============================================
  // ESTADÍSTICAS
  // ============================================

  /**
   * Obtener estadísticas generales de proyectos
   */
  async getEstadisticas(): Promise<{
    total: number;
    porEstado: Record<string, number>;
    porMetodo: Record<string, number>;
    promedioAvance: number;
    atrasados: number;
  }> {
    return this.repository.getStats();
  }

  // ============================================
  // UTILIDADES
  // ============================================

  /**
   * Validar datos de creación según el modo
   */
  private validarDatosCreacion(data: CreateProyectoDTO): void {
    if (!data.nombre || data.nombre.trim().length === 0) {
      throw new Error("El nombre del proyecto es requerido");
    }

    if (data.nombre.length > 200) {
      throw new Error("El nombre del proyecto no puede exceder 200 caracteres");
    }

    if (data.metodoGestion === "SCRUM") {
      // Validaciones específicas para Scrum
      // Por ahora no hay requisitos adicionales
    }
  }

  /**
   * Verificar si un proyecto existe
   */
  async existe(id: string): Promise<boolean> {
    return this.repository.exists(id);
  }

  /**
   * Buscar proyectos por texto
   */
  async buscar(texto: string, limit: number = 10): Promise<Proyecto[]> {
    const result = await this.repository.findMany({
      search: texto,
      limit,
    });
    return result.data;
  }
}
