/**
 * Repository para Órdenes de Trabajo
 *
 * Gestiona las operaciones CRUD sobre la tabla ordenes_trabajo
 * en la base de datos del tenant.
 */

import type { PrismaClient } from "@prisma/client";
import type {
  OrdenTrabajo,
  CreateOrdenDTO,
  UpdateOrdenDTO,
  OrdenFilters,
  EstadoOrden,
  OrdenEstadisticas,
} from "../types";
import type { PaginatedResponse } from "@/shared/types";
import {
  applyTenantScope,
  buildTenantScopedWhere,
  type TenantScopedData,
} from "@/lib/tenant-access";

export class OrdenRepository {
  private prisma: PrismaClient;
  private tenantScope?: TenantScopedData;

  constructor(prismaClient: PrismaClient, tenantScope?: TenantScopedData) {
    this.prisma = prismaClient;
    this.tenantScope = tenantScope;
  }

  /**
   * Crear nueva orden de trabajo
   */
  async create(data: CreateOrdenDTO & { numero: string }): Promise<OrdenTrabajo> {
    const orden = await (this.prisma as any).ordenTrabajo.create({
      data: this.withScopeData({
        numero: data.numero,
        nombre: data.nombre,
        descripcion: data.descripcion,
        fechaInicio: data.fechaInicio,
        fechaFinEstimada: data.fechaFinEstimada,
        presupuestoEstimado: data.presupuestoEstimado,
        prioridad: data.prioridad || "MEDIA",
        metodoProgreso: data.metodoProgreso || "POR_ACTIVIDADES",
        estado: "PENDIENTE",
        porcentajeAvance: 0,
        responsableId: data.responsableId,
        plantillaId: data.plantillaId,
        clienteNombre: data.clienteNombre,
        proyectoNombre: data.proyectoNombre,
      }),
      include: {
        responsable: true,
        actividades: true,
      },
    });

    return orden as unknown as OrdenTrabajo;
  }

  /**
   * Obtener orden por ID
   */
  async findById(id: string): Promise<OrdenTrabajo | null> {
    const orden = await (this.prisma as any).ordenTrabajo.findUnique({
      where: { id },
      include: {
        responsable: true,
        actividades: {
          orderBy: { orden: "asc" },
        },
        asignaciones: true,
      },
    });

    return orden as unknown as OrdenTrabajo | null;
  }

  /**
   * Obtener orden por número
   */
  async findByNumero(numero: string): Promise<OrdenTrabajo | null> {
    const orden = await (this.prisma as any).ordenTrabajo.findUnique({
      where: { numero },
      include: {
        responsable: true,
        actividades: {
          orderBy: { orden: "asc" },
        },
      },
    });

    return orden as unknown as OrdenTrabajo | null;
  }

  /**
   * Listar órdenes con filtros
   */
  async findMany(filters: OrdenFilters): Promise<PaginatedResponse<OrdenTrabajo>> {
    const {
      estado,
      prioridad,
      responsableId,
      fechaDesde,
      fechaHasta,
      search,
      page = 1,
      limit = 10,
    } = filters;

    let where: Record<string, unknown> = {};

    if (estado) {
      where.estado = estado;
    }

    if (prioridad) {
      where.prioridad = prioridad;
    }

    if (responsableId) {
      where.responsableId = responsableId;
    }

    if (fechaDesde || fechaHasta) {
      where.fechaInicio = {};
      if (fechaDesde) {
        (where.fechaInicio as Record<string, unknown>).gte = fechaDesde;
      }
      if (fechaHasta) {
        (where.fechaInicio as Record<string, unknown>).lte = fechaHasta;
      }
    }

    if (search) {
      where.OR = [
        { nombre: { contains: search, mode: "insensitive" } },
        { numero: { contains: search, mode: "insensitive" } },
        { clienteNombre: { contains: search, mode: "insensitive" } },
      ];
    }
    where = this.withScopeWhere(where);

    const [ordenes, total] = await Promise.all([
      (this.prisma as any).ordenTrabajo.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          responsable: true,
          _count: {
            select: { actividades: true },
          },
        },
      }),
      (this.prisma as any).ordenTrabajo.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: ordenes as unknown as OrdenTrabajo[],
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  /**
   * Actualizar orden
   */
  async update(id: string, data: UpdateOrdenDTO): Promise<OrdenTrabajo> {
    const orden = await (this.prisma as any).ordenTrabajo.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        responsable: true,
        actividades: {
          orderBy: { orden: "asc" },
        },
      },
    });

    return orden as unknown as OrdenTrabajo;
  }

  /**
   * Actualizar estado de orden
   */
  async updateEstado(id: string, estado: EstadoOrden): Promise<OrdenTrabajo> {
    const updateData: Record<string, unknown> = {
      estado,
      updatedAt: new Date(),
    };

    // Si se completa, agregar fecha fin real
    if (estado === "COMPLETADA") {
      updateData.fechaFinReal = new Date();
    }

    const orden = await (this.prisma as any).ordenTrabajo.update({
      where: { id },
      data: updateData,
    });

    return orden as unknown as OrdenTrabajo;
  }

  /**
   * Actualizar progreso de orden
   */
  async updateProgreso(id: string, porcentaje: number): Promise<OrdenTrabajo> {
    const orden = await (this.prisma as any).ordenTrabajo.update({
      where: { id },
      data: {
        porcentajeAvance: Math.min(100, Math.max(0, porcentaje)),
        updatedAt: new Date(),
      },
    });

    return orden as unknown as OrdenTrabajo;
  }

  /**
   * Eliminar orden
   */
  async delete(id: string): Promise<void> {
    await (this.prisma as any).ordenTrabajo.delete({
      where: { id },
    });
  }

  /**
   * Obtener estadísticas de órdenes
   */
  async getEstadisticas(): Promise<OrdenEstadisticas> {
    const counts = await (this.prisma as any).ordenTrabajo.groupBy({
      where: this.withScopeWhere({}),
      by: ["estado"],
      _count: { id: true },
    });

    const result: OrdenEstadisticas = {
      total: 0,
      pendientes: 0,
      enProgreso: 0,
      completadas: 0,
      canceladas: 0,
      porcentajeCompletado: 0,
      promedioTiempoCierre: 0,
    };

    for (const count of counts) {
      result.total += count._count.id;
      switch (count.estado) {
        case "PENDIENTE":
          result.pendientes = count._count.id;
          break;
        case "EN_PROGRESO":
          result.enProgreso = count._count.id;
          break;
        case "COMPLETADA":
          result.completadas = count._count.id;
          break;
        case "CANCELADA":
          result.canceladas = count._count.id;
          break;
      }
    }

    if (result.total > 0) {
      result.porcentajeCompletado = Math.round((result.completadas / result.total) * 100);
    }

    return result;
  }

  /**
   * Obtener último número de orden
   */
  async getUltimoNumero(): Promise<string | null> {
    const ultima = await (this.prisma as any).ordenTrabajo.findFirst({
      where: this.withScopeWhere({}),
      orderBy: { numero: "desc" },
      select: { numero: true },
    });

    return ultima?.numero || null;
  }

  private withScopeData<T extends Record<string, unknown>>(data: T): T | (T & TenantScopedData) {
    if (!this.tenantScope) {
      return data;
    }
    return applyTenantScope(data, this.tenantScope);
  }

  private withScopeWhere(where: Record<string, unknown>): Record<string, unknown> {
    if (!this.tenantScope) {
      return where;
    }
    return buildTenantScopedWhere(where, this.tenantScope);
  }
}

export default OrdenRepository;
