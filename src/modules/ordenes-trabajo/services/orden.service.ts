/**
 * Servicio de Órdenes de Trabajo
 *
 * Gestiona la lógica de negocio para órdenes de trabajo.
 */

import type { PrismaClient } from "@prisma/client";
import { OrdenRepository } from "../repository/orden.repository";
import { ConsecutivoService } from "./consecutivo.service";
import { ProgresoService } from "./progreso.service";
import type {
  OrdenTrabajo,
  CreateOrdenDTO,
  UpdateOrdenDTO,
  OrdenFilters,
  EstadoOrden,
  OrdenEstadisticas,
} from "../types";
import type { PaginatedResponse } from "@/shared/types";
import type { TenantScopedData } from "@/lib/tenant-access";

export class OrdenService {
  private repository: OrdenRepository;
  private consecutivoService: ConsecutivoService;
  private progresoService: ProgresoService;

  constructor(prismaClient: PrismaClient, tenantScope?: TenantScopedData) {
    this.repository = new OrdenRepository(prismaClient, tenantScope);
    this.consecutivoService = new ConsecutivoService(prismaClient);
    this.progresoService = new ProgresoService(prismaClient);
  }

  /**
   * Crear nueva orden de trabajo
   */
  async crear(data: CreateOrdenDTO): Promise<OrdenTrabajo> {
    // Generar número consecutivo
    const numero = await this.consecutivoService.generarNumero();

    // Crear la orden
    const orden = await this.repository.create({
      ...data,
      numero,
    });

    return orden;
  }

  /**
   * Obtener orden por ID
   */
  async obtenerPorId(id: string): Promise<OrdenTrabajo | null> {
    return this.repository.findById(id);
  }

  /**
   * Obtener orden por número
   */
  async obtenerPorNumero(numero: string): Promise<OrdenTrabajo | null> {
    return this.repository.findByNumero(numero);
  }

  /**
   * Listar órdenes con filtros
   */
  async listar(filters: OrdenFilters): Promise<PaginatedResponse<OrdenTrabajo>> {
    return this.repository.findMany(filters);
  }

  /**
   * Actualizar orden
   */
  async actualizar(id: string, data: UpdateOrdenDTO): Promise<OrdenTrabajo> {
    const orden = await this.repository.findById(id);

    if (!orden) {
      throw new Error("Orden de trabajo no encontrada");
    }

    return this.repository.update(id, data);
  }

  /**
   * Iniciar orden (cambiar a EN_PROGRESO)
   */
  async iniciar(id: string): Promise<OrdenTrabajo> {
    const orden = await this.repository.findById(id);

    if (!orden) {
      throw new Error("Orden de trabajo no encontrada");
    }

    if (orden.estado !== "PENDIENTE") {
      throw new Error("Solo se pueden iniciar órdenes pendientes");
    }

    return this.repository.updateEstado(id, "EN_PROGRESO");
  }

  /**
   * Pausar orden
   */
  async pausar(id: string): Promise<OrdenTrabajo> {
    const orden = await this.repository.findById(id);

    if (!orden) {
      throw new Error("Orden de trabajo no encontrada");
    }

    if (orden.estado !== "EN_PROGRESO") {
      throw new Error("Solo se pueden pausar órdenes en progreso");
    }

    return this.repository.updateEstado(id, "PAUSADA");
  }

  /**
   * Reanudar orden pausada
   */
  async reanudar(id: string): Promise<OrdenTrabajo> {
    const orden = await this.repository.findById(id);

    if (!orden) {
      throw new Error("Orden de trabajo no encontrada");
    }

    if (orden.estado !== "PAUSADA") {
      throw new Error("Solo se pueden reanudar órdenes pausadas");
    }

    return this.repository.updateEstado(id, "EN_PROGRESO");
  }

  /**
   * Completar orden
   */
  async completar(id: string): Promise<OrdenTrabajo> {
    const orden = await this.repository.findById(id);

    if (!orden) {
      throw new Error("Orden de trabajo no encontrada");
    }

    if (orden.estado === "COMPLETADA") {
      throw new Error("La orden ya está completada");
    }

    if (orden.estado === "CANCELADA") {
      throw new Error("No se pueden completar órdenes canceladas");
    }

    // Actualizar progreso a 100%
    await this.repository.updateProgreso(id, 100);

    return this.repository.updateEstado(id, "COMPLETADA");
  }

  /**
   * Cancelar orden
   */
  async cancelar(id: string): Promise<OrdenTrabajo> {
    const orden = await this.repository.findById(id);

    if (!orden) {
      throw new Error("Orden de trabajo no encontrada");
    }

    if (orden.estado === "COMPLETADA") {
      throw new Error("No se pueden cancelar órdenes completadas");
    }

    return this.repository.updateEstado(id, "CANCELADA");
  }

  /**
   * Actualizar progreso de la orden
   */
  async actualizarProgreso(id: string): Promise<number> {
    return this.progresoService.actualizarProgreso(id);
  }

  /**
   * Eliminar orden
   */
  async eliminar(id: string): Promise<void> {
    const orden = await this.repository.findById(id);

    if (!orden) {
      throw new Error("Orden de trabajo no encontrada");
    }

    if (orden.estado === "EN_PROGRESO") {
      throw new Error("No se pueden eliminar órdenes en progreso");
    }

    await this.repository.delete(id);
  }

  /**
   * Obtener estadísticas
   */
  async obtenerEstadisticas(): Promise<OrdenEstadisticas> {
    return this.repository.getEstadisticas();
  }

  /**
   * Duplicar orden (crear copia)
   */
  async duplicar(id: string): Promise<OrdenTrabajo> {
    const ordenOriginal = await this.repository.findById(id);

    if (!ordenOriginal) {
      throw new Error("Orden de trabajo no encontrada");
    }

    // Crear nueva orden con los mismos datos
    const nuevaOrden = await this.crear({
      nombre: `${ordenOriginal.nombre} (copia)`,
      descripcion: ordenOriginal.descripcion || undefined,
      fechaInicio: new Date(),
      fechaFinEstimada: ordenOriginal.fechaFinEstimada,
      presupuestoEstimado: ordenOriginal.presupuestoEstimado || undefined,
      prioridad: ordenOriginal.prioridad,
      metodoProgreso: ordenOriginal.metodoProgreso,
      responsableId: ordenOriginal.responsableId || undefined,
      clienteNombre: ordenOriginal.clienteNombre || undefined,
      proyectoNombre: ordenOriginal.proyectoNombre || undefined,
    });

    // TODO: Copiar actividades también

    return nuevaOrden;
  }
}

export default OrdenService;
