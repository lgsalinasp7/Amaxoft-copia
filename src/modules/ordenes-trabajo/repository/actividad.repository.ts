/**
 * Repository para Actividades
 *
 * Gestiona las operaciones CRUD sobre la tabla actividades
 * en la base de datos del tenant.
 */

import type { PrismaClient } from "@prisma/client";
import type {
  Actividad,
  CreateActividadDTO,
  UpdateActividadDTO,
  EstadoActividad,
  ActividadKanban,
  KanbanColumn,
} from "../types";

export class ActividadRepository {
  private prisma: PrismaClient;

  constructor(prismaClient: PrismaClient) {
    this.prisma = prismaClient;
  }

  /**
   * Crear nueva actividad
   */
  async create(data: CreateActividadDTO): Promise<Actividad> {
    // Obtener el orden máximo actual
    const maxOrden = await (this.prisma as any).actividad.findFirst({
      where: { ordenTrabajoId: data.ordenTrabajoId },
      orderBy: { orden: "desc" },
      select: { orden: true },
    });

    const nuevoOrden = data.orden ?? (maxOrden?.orden ?? -1) + 1;

    const actividad = await (this.prisma as any).actividad.create({
      data: {
        ordenTrabajoId: data.ordenTrabajoId,
        nombre: data.nombre,
        descripcion: data.descripcion,
        orden: nuevoOrden,
        dependeDeId: data.dependeDeId,
        tipoDependencia: data.tipoDependencia || "NINGUNA",
        fechaInicio: data.fechaInicio,
        fechaFinEstimada: data.fechaFinEstimada,
        horasEstimadas: data.horasEstimadas,
        asignadoAId: data.asignadoAId,
        estado: "PENDIENTE",
        porcentaje: 0,
      },
      include: {
        asignadoA: true,
        dependeDe: true,
      },
    });

    return actividad as unknown as Actividad;
  }

  /**
   * Obtener actividad por ID
   */
  async findById(id: string): Promise<Actividad | null> {
    const actividad = await (this.prisma as any).actividad.findUnique({
      where: { id },
      include: {
        asignadoA: true,
        dependeDe: true,
        dependientes: true,
        ordenTrabajo: {
          select: { id: true, nombre: true, numero: true },
        },
      },
    });

    return actividad as unknown as Actividad | null;
  }

  /**
   * Obtener actividades de una orden
   */
  async findByOrdenId(ordenTrabajoId: string): Promise<Actividad[]> {
    const actividades = await (this.prisma as any).actividad.findMany({
      where: { ordenTrabajoId },
      orderBy: { orden: "asc" },
      include: {
        asignadoA: true,
        dependeDe: true,
      },
    });

    return actividades as unknown as Actividad[];
  }

  /**
   * Actualizar actividad
   */
  async update(id: string, data: UpdateActividadDTO): Promise<Actividad> {
    const actividad = await (this.prisma as any).actividad.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        asignadoA: true,
        dependeDe: true,
      },
    });

    return actividad as unknown as Actividad;
  }

  /**
   * Actualizar estado de actividad
   */
  async updateEstado(id: string, estado: EstadoActividad, porcentaje?: number): Promise<Actividad> {
    const updateData: Record<string, unknown> = {
      estado,
      updatedAt: new Date(),
    };

    // Ajustar porcentaje según estado
    if (estado === "COMPLETADA") {
      updateData.porcentaje = 100;
      updateData.fechaFinReal = new Date();
    } else if (estado === "PENDIENTE") {
      updateData.porcentaje = 0;
    } else if (porcentaje !== undefined) {
      updateData.porcentaje = Math.min(100, Math.max(0, porcentaje));
    }

    const actividad = await (this.prisma as any).actividad.update({
      where: { id },
      data: updateData,
      include: {
        asignadoA: true,
      },
    });

    return actividad as unknown as Actividad;
  }

  /**
   * Reordenar actividades
   */
  async reordenar(ordenTrabajoId: string, idsEnOrden: string[]): Promise<void> {
    // Actualizar el orden de cada actividad
    await Promise.all(
      idsEnOrden.map((id, index) =>
        (this.prisma as any).actividad.update({
          where: { id },
          data: { orden: index },
        })
      )
    );
  }

  /**
   * Eliminar actividad
   */
  async delete(id: string): Promise<void> {
    // Primero, liberar las actividades que dependen de esta
    await (this.prisma as any).actividad.updateMany({
      where: { dependeDeId: id },
      data: { dependeDeId: null, tipoDependencia: "NINGUNA" },
    });

    // Luego eliminar
    await (this.prisma as any).actividad.delete({
      where: { id },
    });
  }

  /**
   * Obtener actividades para vista Kanban
   */
  async getKanbanData(ordenTrabajoId?: string): Promise<KanbanColumn[]> {
    const where: Record<string, unknown> = {};
    if (ordenTrabajoId) {
      where.ordenTrabajoId = ordenTrabajoId;
    }

    const actividades = await (this.prisma as any).actividad.findMany({
      where,
      include: {
        asignadoA: { select: { nombre: true } },
        ordenTrabajo: { select: { nombre: true } },
      },
      orderBy: { orden: "asc" },
    });

    // Agrupar por estado
    const columnas: KanbanColumn[] = [
      { id: "PENDIENTE", title: "Pendientes", items: [], color: "#eab308" },
      { id: "EN_PROGRESO", title: "En Progreso", items: [], color: "#3b82f6" },
      { id: "COMPLETADA", title: "Completadas", items: [], color: "#22c55e" },
      { id: "BLOQUEADA", title: "Bloqueadas", items: [], color: "#ef4444" },
    ];

    for (const act of actividades) {
      const item: ActividadKanban = {
        id: act.id,
        nombre: act.nombre,
        descripcion: act.descripcion,
        estado: act.estado,
        asignadoANombre: act.asignadoA?.nombre || null,
        fechaFinEstimada: act.fechaFinEstimada,
        ordenTrabajoNombre: act.ordenTrabajo.nombre,
      };

      const columna = columnas.find((c) => c.id === act.estado);
      if (columna) {
        columna.items.push(item);
      }
    }

    return columnas;
  }

  /**
   * Contar actividades por estado en una orden
   */
  async countByEstado(ordenTrabajoId: string): Promise<Record<EstadoActividad, number>> {
    const counts = await (this.prisma as any).actividad.groupBy({
      by: ["estado"],
      where: { ordenTrabajoId },
      _count: { id: true },
    });

    const result: Record<EstadoActividad, number> = {
      PENDIENTE: 0,
      EN_PROGRESO: 0,
      PAUSADA: 0,
      COMPLETADA: 0,
      CANCELADA: 0,
      BLOQUEADA: 0,
    };

    for (const count of counts) {
      result[count.estado as EstadoActividad] = count._count.id;
    }

    return result;
  }

  /**
   * Verificar si una actividad puede iniciar (dependencias cumplidas)
   */
  async canStart(id: string): Promise<boolean> {
    const actividad = await (this.prisma as any).actividad.findUnique({
      where: { id },
      include: { dependeDe: true },
    });

    if (!actividad) return false;

    // Si no tiene dependencia, puede iniciar
    if (!actividad.dependeDeId) return true;

    // Si tiene dependencia, verificar el tipo
    switch (actividad.tipoDependencia) {
      case "NINGUNA":
      case "PARALELA":
        return true;
      case "FIN_A_INICIO":
        // Verificar que la actividad padre esté completada
        return actividad.dependeDe?.estado === "COMPLETADA";
      default:
        return true;
    }
  }
}

export default ActividadRepository;
