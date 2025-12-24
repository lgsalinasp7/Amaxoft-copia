/**
 * Servicio de registro de horas trabajadas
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
  constructor(private prisma: TenantPrismaClient) {}

  /**
   * Registra horas trabajadas en una actividad
   */
  async registrarHoras(data: {
    actividadId: string;
    recursoHumanoId: string;
    horas: number;
    fecha: Date;
    notas?: string;
  }): Promise<RegistroHoras> {
    // Obtener costo por hora del recurso
    const recurso = await this.prisma.recursoHumano.findUnique({
      where: { id: data.recursoHumanoId },
      include: { usuario: { select: { name: true } } },
    });

    if (!recurso) {
      throw new Error("Recurso humano no encontrado");
    }

    const costoCalculado = Number(recurso.costPerHour) * data.horas;

    const registro = await this.prisma.registroHoras.create({
      data: {
        actividadId: data.actividadId,
        recursoHumanoId: data.recursoHumanoId,
        hoursLogged: data.horas,
        date: data.fecha,
        notes: data.notas,
      },
      include: {
        actividad: { select: { name: true } },
        recursoHumano: {
          include: { usuario: { select: { name: true } } },
        },
      },
    });

    return {
      id: registro.id,
      actividadId: registro.actividadId,
      actividadNombre: registro.actividad.name,
      recursoHumanoId: registro.recursoHumanoId,
      recursoNombre: registro.recursoHumano.usuario.name,
      horasRegistradas: Number(registro.hoursLogged),
      fecha: registro.date,
      notas: registro.notes ?? undefined,
      costoCalculado,
      createdAt: registro.createdAt,
      updatedAt: registro.updatedAt,
    };
  }

  /**
   * Lista registros de horas de una actividad
   */
  async listarHorasActividad(actividadId: string): Promise<RegistroHoras[]> {
    const registros = await this.prisma.registroHoras.findMany({
      where: { actividadId },
      include: {
        actividad: { select: { name: true } },
        recursoHumano: {
          include: { usuario: { select: { name: true } } },
        },
      },
      orderBy: { date: "desc" },
    });

    return Promise.all(
      registros.map(async (r) => {
        const costoPorHora = Number(r.recursoHumano.costPerHour);
        return {
          id: r.id,
          actividadId: r.actividadId,
          actividadNombre: r.actividad.name,
          recursoHumanoId: r.recursoHumanoId,
          recursoNombre: r.recursoHumano.usuario.name,
          horasRegistradas: Number(r.hoursLogged),
          fecha: r.date,
          notas: r.notes ?? undefined,
          costoCalculado: costoPorHora * Number(r.hoursLogged),
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        };
      })
    );
  }

  /**
   * Lista registros de horas de una orden (todas sus actividades)
   */
  async listarHorasOrden(ordenId: string): Promise<RegistroHoras[]> {
    const registros = await this.prisma.registroHoras.findMany({
      where: {
        actividad: { ordenId },
      },
      include: {
        actividad: { select: { name: true } },
        recursoHumano: {
          include: { usuario: { select: { name: true } } },
        },
      },
      orderBy: { date: "desc" },
    });

    return registros.map((r) => {
      const costoPorHora = Number(r.recursoHumano.costPerHour);
      return {
        id: r.id,
        actividadId: r.actividadId,
        actividadNombre: r.actividad.name,
        recursoHumanoId: r.recursoHumanoId,
        recursoNombre: r.recursoHumano.usuario.name,
        horasRegistradas: Number(r.hoursLogged),
        fecha: r.date,
        notas: r.notes ?? undefined,
        costoCalculado: costoPorHora * Number(r.hoursLogged),
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      };
    });
  }

  /**
   * Actualiza un registro de horas
   */
  async actualizarHoras(
    id: string,
    data: Partial<{
      horas: number;
      fecha: Date;
      notas: string;
    }>
  ): Promise<RegistroHoras> {
    const registro = await this.prisma.registroHoras.update({
      where: { id },
      data: {
        hoursLogged: data.horas,
        date: data.fecha,
        notes: data.notas,
      },
      include: {
        actividad: { select: { name: true } },
        recursoHumano: {
          include: { usuario: { select: { name: true } } },
        },
      },
    });

    const costoPorHora = Number(registro.recursoHumano.costPerHour);

    return {
      id: registro.id,
      actividadId: registro.actividadId,
      actividadNombre: registro.actividad.name,
      recursoHumanoId: registro.recursoHumanoId,
      recursoNombre: registro.recursoHumano.usuario.name,
      horasRegistradas: Number(registro.hoursLogged),
      fecha: registro.date,
      notas: registro.notes ?? undefined,
      costoCalculado: costoPorHora * Number(registro.hoursLogged),
      createdAt: registro.createdAt,
      updatedAt: registro.updatedAt,
    };
  }

  /**
   * Elimina un registro de horas
   */
  async eliminarHoras(id: string): Promise<void> {
    await this.prisma.registroHoras.delete({ where: { id } });
  }

  /**
   * Obtiene resumen de horas por usuario en un rango de fechas
   */
  async obtenerResumenPorUsuario(
    fechaInicio: Date,
    fechaFin: Date
  ): Promise<ResumenHorasUsuario[]> {
    const registros = await this.prisma.registroHoras.findMany({
      where: {
        date: {
          gte: fechaInicio,
          lte: fechaFin,
        },
      },
      include: {
        actividad: { select: { name: true } },
        recursoHumano: {
          include: { usuario: { select: { id: true, name: true } } },
        },
      },
    });

    // Agrupar por usuario
    const porUsuario = new Map<string, {
      nombre: string;
      horasTotales: number;
      costoTotal: number;
      horasPorActividad: Map<string, { nombre: string; horas: number }>;
    }>();

    for (const r of registros) {
      const userId = r.recursoHumano.usuario.id;
      const userName = r.recursoHumano.usuario.name;
      const horas = Number(r.hoursLogged);
      const costo = horas * Number(r.recursoHumano.costPerHour);

      if (!porUsuario.has(userId)) {
        porUsuario.set(userId, {
          nombre: userName,
          horasTotales: 0,
          costoTotal: 0,
          horasPorActividad: new Map(),
        });
      }

      const usuario = porUsuario.get(userId)!;
      usuario.horasTotales += horas;
      usuario.costoTotal += costo;

      const actId = r.actividadId;
      if (!usuario.horasPorActividad.has(actId)) {
        usuario.horasPorActividad.set(actId, {
          nombre: r.actividad.name,
          horas: 0,
        });
      }
      usuario.horasPorActividad.get(actId)!.horas += horas;
    }

    return Array.from(porUsuario.entries()).map(([userId, data]) => ({
      usuarioId: userId,
      nombre: data.nombre,
      horasTotales: data.horasTotales,
      costoTotal: data.costoTotal,
      horasPorActividad: Array.from(data.horasPorActividad.entries()).map(
        ([actId, actData]) => ({
          actividadId: actId,
          actividadNombre: actData.nombre,
          horas: actData.horas,
        })
      ),
    }));
  }

  /**
   * Obtiene resumen de horas de una orden comparando estimado vs real
   */
  async obtenerResumenOrden(ordenId: string): Promise<ResumenHorasOrden> {
    const orden = await this.prisma.ordenTrabajo.findUnique({
      where: { id: ordenId },
      include: {
        recursosAsignados: {
          where: { recursoHumanoId: { not: null } },
        },
        actividades: {
          include: {
            registrosHoras: {
              include: {
                recursoHumano: true,
              },
            },
          },
        },
      },
    });

    if (!orden) {
      throw new Error("Orden no encontrada");
    }

    // Horas estimadas = suma de asignaciones de recursos humanos
    const horasEstimadas = orden.recursosAsignados.reduce(
      (sum, a) => sum + Number(a.quantity),
      0
    );

    // Costo estimado = suma de costos de asignaciones
    const costoEstimado = orden.recursosAsignados.reduce(
      (sum, a) => sum + Number(a.cost),
      0
    );

    // Horas trabajadas y costo real
    let horasTrabajadas = 0;
    let costoReal = 0;

    for (const actividad of orden.actividades) {
      for (const registro of actividad.registrosHoras) {
        const horas = Number(registro.hoursLogged);
        horasTrabajadas += horas;
        costoReal += horas * Number(registro.recursoHumano.costPerHour);
      }
    }

    // Calcular progreso de actividades
    const totalActividades = orden.actividades.length;
    const actividadesCompletadas = orden.actividades.filter(
      (a) => a.status === "COMPLETADA"
    ).length;
    const porcentajeAvance =
      totalActividades > 0
        ? (actividadesCompletadas / totalActividades) * 100
        : 0;

    return {
      ordenId: orden.id,
      ordenNombre: orden.name,
      horasEstimadas,
      horasTrabajadas,
      costoEstimado,
      costoReal,
      diferencia: costoEstimado - costoReal,
      porcentajeAvance,
    };
  }

  /**
   * Obtiene registros de horas de un usuario en un rango de fechas
   */
  async obtenerHorasUsuario(
    recursoHumanoId: string,
    fechaInicio: Date,
    fechaFin: Date
  ): Promise<RegistroHoras[]> {
    const registros = await this.prisma.registroHoras.findMany({
      where: {
        recursoHumanoId,
        date: {
          gte: fechaInicio,
          lte: fechaFin,
        },
      },
      include: {
        actividad: { select: { name: true } },
        recursoHumano: {
          include: { usuario: { select: { name: true } } },
        },
      },
      orderBy: { date: "asc" },
    });

    return registros.map((r) => {
      const costoPorHora = Number(r.recursoHumano.costPerHour);
      return {
        id: r.id,
        actividadId: r.actividadId,
        actividadNombre: r.actividad.name,
        recursoHumanoId: r.recursoHumanoId,
        recursoNombre: r.recursoHumano.usuario.name,
        horasRegistradas: Number(r.hoursLogged),
        fecha: r.date,
        notas: r.notes ?? undefined,
        costoCalculado: costoPorHora * Number(r.hoursLogged),
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      };
    });
  }
}

