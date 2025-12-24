/**
 * Servicio de plantillas reutilizables para órdenes de trabajo
 */

import type { TenantPrismaClient } from "@/infrastructure/database";
import type { EstadoOrden, PrioridadActividad } from "../types";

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

export interface CrearOrdenDesdeDTO {
  plantillaId: string;
  nombre: string;
  descripcion?: string;
  fechaInicio: Date;
  presupuesto: number;
  propietarioId: string;
}

export class PlantillasService {
  constructor(private prisma: TenantPrismaClient) {}

  /**
   * Lista todas las plantillas disponibles (públicas + del usuario)
   */
  async listar(usuarioId?: string): Promise<Plantilla[]> {
    const plantillas = await this.prisma.plantilla.findMany({
      where: {
        OR: [
          { isPublic: true },
          ...(usuarioId ? [{ ownerId: usuarioId }] : []),
        ],
      },
      include: {
        owner: {
          select: { name: true },
        },
        plantillaActividades: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: [{ isPublic: "desc" }, { name: "asc" }],
    });

    return plantillas.map((p) => ({
      id: p.id,
      nombre: p.name,
      descripcion: p.description ?? undefined,
      tipo: p.type,
      esPublica: p.isPublic,
      propietarioId: p.ownerId ?? undefined,
      propietarioNombre: p.owner?.name,
      actividades: p.plantillaActividades.map((a) => ({
        id: a.id,
        plantillaId: a.plantillaId,
        nombre: a.name,
        descripcion: a.description ?? undefined,
        duracionDias: a.durationDays ?? undefined,
        orden: a.order,
      })),
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }));
  }

  /**
   * Obtiene una plantilla por ID
   */
  async obtener(id: string): Promise<Plantilla | null> {
    const plantilla = await this.prisma.plantilla.findUnique({
      where: { id },
      include: {
        owner: {
          select: { name: true },
        },
        plantillaActividades: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!plantilla) return null;

    return {
      id: plantilla.id,
      nombre: plantilla.name,
      descripcion: plantilla.description ?? undefined,
      tipo: plantilla.type,
      esPublica: plantilla.isPublic,
      propietarioId: plantilla.ownerId ?? undefined,
      propietarioNombre: plantilla.owner?.name,
      actividades: plantilla.plantillaActividades.map((a) => ({
        id: a.id,
        plantillaId: a.plantillaId,
        nombre: a.name,
        descripcion: a.description ?? undefined,
        duracionDias: a.durationDays ?? undefined,
        orden: a.order,
      })),
      createdAt: plantilla.createdAt,
      updatedAt: plantilla.updatedAt,
    };
  }

  /**
   * Crea una nueva plantilla
   */
  async crear(data: CrearPlantillaDTO, usuarioId?: string): Promise<Plantilla> {
    const plantilla = await this.prisma.plantilla.create({
      data: {
        name: data.nombre,
        description: data.descripcion,
        type: data.tipo,
        isPublic: data.esPublica ?? false,
        ownerId: usuarioId,
        plantillaActividades: {
          create:
            data.actividades?.map((a, index) => ({
              name: a.nombre,
              description: a.descripcion,
              durationDays: a.duracionDias,
              order: a.orden ?? index,
            })) ?? [],
        },
      },
      include: {
        owner: { select: { name: true } },
        plantillaActividades: { orderBy: { order: "asc" } },
      },
    });

    return {
      id: plantilla.id,
      nombre: plantilla.name,
      descripcion: plantilla.description ?? undefined,
      tipo: plantilla.type,
      esPublica: plantilla.isPublic,
      propietarioId: plantilla.ownerId ?? undefined,
      propietarioNombre: plantilla.owner?.name,
      actividades: plantilla.plantillaActividades.map((a) => ({
        id: a.id,
        plantillaId: a.plantillaId,
        nombre: a.name,
        descripcion: a.description ?? undefined,
        duracionDias: a.durationDays ?? undefined,
        orden: a.order,
      })),
      createdAt: plantilla.createdAt,
      updatedAt: plantilla.updatedAt,
    };
  }

  /**
   * Actualiza una plantilla existente
   */
  async actualizar(
    id: string,
    data: Partial<CrearPlantillaDTO>
  ): Promise<Plantilla> {
    // Primero actualizar la plantilla
    const plantilla = await this.prisma.plantilla.update({
      where: { id },
      data: {
        name: data.nombre,
        description: data.descripcion,
        type: data.tipo,
        isPublic: data.esPublica,
      },
      include: {
        owner: { select: { name: true } },
        plantillaActividades: { orderBy: { order: "asc" } },
      },
    });

    // Si se proporcionaron actividades, reemplazar todas
    if (data.actividades) {
      await this.prisma.plantillaActividad.deleteMany({
        where: { plantillaId: id },
      });

      await this.prisma.plantillaActividad.createMany({
        data: data.actividades.map((a, index) => ({
          plantillaId: id,
          name: a.nombre,
          description: a.descripcion,
          durationDays: a.duracionDias,
          order: a.orden ?? index,
        })),
      });

      // Re-fetch para obtener las nuevas actividades
      const updated = await this.prisma.plantilla.findUnique({
        where: { id },
        include: {
          owner: { select: { name: true } },
          plantillaActividades: { orderBy: { order: "asc" } },
        },
      });

      if (updated) {
        return {
          id: updated.id,
          nombre: updated.name,
          descripcion: updated.description ?? undefined,
          tipo: updated.type,
          esPublica: updated.isPublic,
          propietarioId: updated.ownerId ?? undefined,
          propietarioNombre: updated.owner?.name,
          actividades: updated.plantillaActividades.map((a) => ({
            id: a.id,
            plantillaId: a.plantillaId,
            nombre: a.name,
            descripcion: a.description ?? undefined,
            duracionDias: a.durationDays ?? undefined,
            orden: a.order,
          })),
          createdAt: updated.createdAt,
          updatedAt: updated.updatedAt,
        };
      }
    }

    return {
      id: plantilla.id,
      nombre: plantilla.name,
      descripcion: plantilla.description ?? undefined,
      tipo: plantilla.type,
      esPublica: plantilla.isPublic,
      propietarioId: plantilla.ownerId ?? undefined,
      propietarioNombre: plantilla.owner?.name,
      actividades: plantilla.plantillaActividades.map((a) => ({
        id: a.id,
        plantillaId: a.plantillaId,
        nombre: a.name,
        descripcion: a.description ?? undefined,
        duracionDias: a.durationDays ?? undefined,
        orden: a.order,
      })),
      createdAt: plantilla.createdAt,
      updatedAt: plantilla.updatedAt,
    };
  }

  /**
   * Elimina una plantilla
   */
  async eliminar(id: string): Promise<void> {
    await this.prisma.plantilla.delete({ where: { id } });
  }

  /**
   * Crea una orden de trabajo desde una plantilla
   */
  async crearOrdenDesde(data: CrearOrdenDesdeDTO): Promise<string> {
    const plantilla = await this.obtener(data.plantillaId);

    if (!plantilla) {
      throw new Error("Plantilla no encontrada");
    }

    // Generar número consecutivo
    const lastOrden = await this.prisma.ordenTrabajo.findFirst({
      orderBy: { consecutiveNumber: "desc" },
    });

    let nextNumber = 1;
    if (lastOrden) {
      const lastNum = parseInt(lastOrden.consecutiveNumber.split("-")[1]);
      nextNumber = lastNum + 1;
    }
    const consecutiveNumber = `OT-${nextNumber.toString().padStart(6, "0")}`;

    // Calcular fecha de fin basada en duraciones
    const totalDias = plantilla.actividades.reduce(
      (sum, a) => sum + (a.duracionDias ?? 1),
      0
    );
    const fechaFin = new Date(data.fechaInicio);
    fechaFin.setDate(fechaFin.getDate() + totalDias);

    // Crear la orden con sus actividades
    const orden = await this.prisma.ordenTrabajo.create({
      data: {
        consecutiveNumber,
        name: data.nombre,
        description: data.descripcion,
        status: "PLANIFICACION" as EstadoOrden,
        startDate: data.fechaInicio,
        endDate: fechaFin,
        budget: data.presupuesto,
        ownerId: data.propietarioId,
        plantillaOrigenId: data.plantillaId,
        actividades: {
          create: plantilla.actividades.map((a, index) => {
            // Calcular fecha de inicio de cada actividad
            const diasAnteriores = plantilla.actividades
              .slice(0, index)
              .reduce((sum, act) => sum + (act.duracionDias ?? 1), 0);
            const fechaInicioAct = new Date(data.fechaInicio);
            fechaInicioAct.setDate(fechaInicioAct.getDate() + diasAnteriores);

            const fechaFinAct = new Date(fechaInicioAct);
            fechaFinAct.setDate(
              fechaFinAct.getDate() + (a.duracionDias ?? 1) - 1
            );

            return {
              name: a.nombre,
              description: a.descripcion,
              status: "PENDIENTE",
              startDate: fechaInicioAct,
              dueDate: fechaFinAct,
              progress: 0,
              priority: "MEDIA" as PrioridadActividad,
            };
          }),
        },
      },
    });

    return orden.id;
  }

  /**
   * Crea una plantilla desde una orden existente
   */
  async crearDesdeOrden(
    ordenId: string,
    data: { nombre: string; descripcion?: string; tipo: string; esPublica?: boolean },
    usuarioId?: string
  ): Promise<Plantilla> {
    const orden = await this.prisma.ordenTrabajo.findUnique({
      where: { id: ordenId },
      include: {
        actividades: {
          orderBy: { startDate: "asc" },
        },
      },
    });

    if (!orden) {
      throw new Error("Orden no encontrada");
    }

    // Calcular duración en días de cada actividad
    const actividades = orden.actividades.map((a, index) => {
      let duracionDias = 1;
      if (a.startDate && a.dueDate) {
        const diff = a.dueDate.getTime() - a.startDate.getTime();
        duracionDias = Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
      }

      return {
        nombre: a.name,
        descripcion: a.description ?? undefined,
        duracionDias,
        orden: index,
      };
    });

    return this.crear(
      {
        nombre: data.nombre,
        descripcion: data.descripcion,
        tipo: data.tipo,
        esPublica: data.esPublica,
        actividades,
      },
      usuarioId
    );
  }

  /**
   * Agrega una actividad a una plantilla
   */
  async agregarActividad(
    plantillaId: string,
    data: {
      nombre: string;
      descripcion?: string;
      duracionDias?: number;
    }
  ): Promise<PlantillaActividad> {
    // Obtener el orden máximo actual
    const maxOrden = await this.prisma.plantillaActividad.aggregate({
      where: { plantillaId },
      _max: { order: true },
    });

    const actividad = await this.prisma.plantillaActividad.create({
      data: {
        plantillaId,
        name: data.nombre,
        description: data.descripcion,
        durationDays: data.duracionDias,
        order: (maxOrden._max.order ?? -1) + 1,
      },
    });

    return {
      id: actividad.id,
      plantillaId: actividad.plantillaId,
      nombre: actividad.name,
      descripcion: actividad.description ?? undefined,
      duracionDias: actividad.durationDays ?? undefined,
      orden: actividad.order,
    };
  }

  /**
   * Actualiza una actividad de plantilla
   */
  async actualizarActividad(
    actividadId: string,
    data: Partial<{
      nombre: string;
      descripcion: string;
      duracionDias: number;
      orden: number;
    }>
  ): Promise<PlantillaActividad> {
    const actividad = await this.prisma.plantillaActividad.update({
      where: { id: actividadId },
      data: {
        name: data.nombre,
        description: data.descripcion,
        durationDays: data.duracionDias,
        order: data.orden,
      },
    });

    return {
      id: actividad.id,
      plantillaId: actividad.plantillaId,
      nombre: actividad.name,
      descripcion: actividad.description ?? undefined,
      duracionDias: actividad.durationDays ?? undefined,
      orden: actividad.order,
    };
  }

  /**
   * Elimina una actividad de plantilla
   */
  async eliminarActividad(actividadId: string): Promise<void> {
    await this.prisma.plantillaActividad.delete({ where: { id: actividadId } });
  }

  /**
   * Reordena las actividades de una plantilla
   */
  async reordenarActividades(
    plantillaId: string,
    ordenIds: string[]
  ): Promise<void> {
    // Actualizar el orden de cada actividad en una transacción
    await this.prisma.$transaction(
      ordenIds.map((id, index) =>
        this.prisma.plantillaActividad.update({
          where: { id },
          data: { order: index },
        })
      )
    );
  }

  /**
   * Lista tipos de plantilla existentes
   */
  async listarTipos(): Promise<string[]> {
    const tipos = await this.prisma.plantilla.findMany({
      select: { type: true },
      distinct: ["type"],
    });

    return tipos.map((t) => t.type);
  }
}

