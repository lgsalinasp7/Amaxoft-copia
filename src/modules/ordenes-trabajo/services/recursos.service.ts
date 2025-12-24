/**
 * Servicio de gestión de recursos humanos y materiales
 */

import type { TenantPrismaClient } from "@/infrastructure/database";
import type { RecursoHumano, RecursoMaterial, RecursoAsignado } from "../types";

export class RecursosService {
  constructor(private prisma: TenantPrismaClient) {}

  // =====================
  // RECURSOS HUMANOS
  // =====================

  /**
   * Lista todos los recursos humanos del tenant
   */
  async listarRecursosHumanos(): Promise<RecursoHumano[]> {
    const recursos = await this.prisma.recursoHumano.findMany({
      include: {
        usuario: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return recursos.map((r) => ({
      id: r.id,
      usuarioId: r.usuarioId,
      nombre: r.usuario.name,
      email: r.usuario.email,
      rol: r.role,
      costoPorHora: Number(r.costPerHour),
      disponibilidad: r.availability as RecursoHumano["disponibilidad"],
      horasAsignadas: 0, // Se calcula por separado
      horasTrabajadas: 0,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));
  }

  /**
   * Obtiene un recurso humano por ID
   */
  async obtenerRecursoHumano(id: string): Promise<RecursoHumano | null> {
    const recurso = await this.prisma.recursoHumano.findUnique({
      where: { id },
      include: {
        usuario: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        asignaciones: {
          include: {
            orden: { select: { name: true, consecutiveNumber: true } },
            actividad: { select: { name: true } },
          },
        },
        registrosHoras: true,
      },
    });

    if (!recurso) return null;

    const horasAsignadas = recurso.asignaciones.reduce(
      (sum, a) => sum + Number(a.quantity),
      0
    );
    const horasTrabajadas = recurso.registrosHoras.reduce(
      (sum, r) => sum + Number(r.hoursLogged),
      0
    );

    return {
      id: recurso.id,
      usuarioId: recurso.usuarioId,
      nombre: recurso.usuario.name,
      email: recurso.usuario.email,
      rol: recurso.role,
      costoPorHora: Number(recurso.costPerHour),
      disponibilidad: recurso.availability as RecursoHumano["disponibilidad"],
      horasAsignadas,
      horasTrabajadas,
      createdAt: recurso.createdAt,
      updatedAt: recurso.updatedAt,
    };
  }

  /**
   * Crea un recurso humano
   */
  async crearRecursoHumano(data: {
    usuarioId: string;
    rol: string;
    costoPorHora: number;
    disponibilidad?: RecursoHumano["disponibilidad"];
  }): Promise<RecursoHumano> {
    const recurso = await this.prisma.recursoHumano.create({
      data: {
        usuarioId: data.usuarioId,
        role: data.rol,
        costPerHour: data.costoPorHora,
        availability: data.disponibilidad,
      },
      include: {
        usuario: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return {
      id: recurso.id,
      usuarioId: recurso.usuarioId,
      nombre: recurso.usuario.name,
      email: recurso.usuario.email,
      rol: recurso.role,
      costoPorHora: Number(recurso.costPerHour),
      disponibilidad: recurso.availability as RecursoHumano["disponibilidad"],
      horasAsignadas: 0,
      horasTrabajadas: 0,
      createdAt: recurso.createdAt,
      updatedAt: recurso.updatedAt,
    };
  }

  /**
   * Actualiza un recurso humano
   */
  async actualizarRecursoHumano(
    id: string,
    data: Partial<{
      rol: string;
      costoPorHora: number;
      disponibilidad: RecursoHumano["disponibilidad"];
    }>
  ): Promise<RecursoHumano> {
    const recurso = await this.prisma.recursoHumano.update({
      where: { id },
      data: {
        role: data.rol,
        costPerHour: data.costoPorHora,
        availability: data.disponibilidad,
      },
      include: {
        usuario: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return {
      id: recurso.id,
      usuarioId: recurso.usuarioId,
      nombre: recurso.usuario.name,
      email: recurso.usuario.email,
      rol: recurso.role,
      costoPorHora: Number(recurso.costPerHour),
      disponibilidad: recurso.availability as RecursoHumano["disponibilidad"],
      horasAsignadas: 0,
      horasTrabajadas: 0,
      createdAt: recurso.createdAt,
      updatedAt: recurso.updatedAt,
    };
  }

  // =====================
  // RECURSOS MATERIALES
  // =====================

  /**
   * Lista todos los recursos materiales del tenant
   */
  async listarRecursosMateriales(): Promise<RecursoMaterial[]> {
    const recursos = await this.prisma.recursoMaterial.findMany({
      orderBy: { name: "asc" },
    });

    return recursos.map((r) => ({
      id: r.id,
      nombre: r.name,
      descripcion: r.description,
      costoUnitario: Number(r.unitCost),
      stock: r.stock,
      unidad: r.unit,
      cantidadAsignada: 0, // Se calcula por separado
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));
  }

  /**
   * Obtiene un recurso material por ID
   */
  async obtenerRecursoMaterial(id: string): Promise<RecursoMaterial | null> {
    const recurso = await this.prisma.recursoMaterial.findUnique({
      where: { id },
      include: {
        asignaciones: {
          include: {
            orden: { select: { name: true, consecutiveNumber: true } },
          },
        },
      },
    });

    if (!recurso) return null;

    const cantidadAsignada = recurso.asignaciones.reduce(
      (sum, a) => sum + Number(a.quantity),
      0
    );

    return {
      id: recurso.id,
      nombre: recurso.name,
      descripcion: recurso.description,
      costoUnitario: Number(recurso.unitCost),
      stock: recurso.stock,
      unidad: recurso.unit,
      cantidadAsignada,
      createdAt: recurso.createdAt,
      updatedAt: recurso.updatedAt,
    };
  }

  /**
   * Crea un recurso material
   */
  async crearRecursoMaterial(data: {
    nombre: string;
    descripcion?: string;
    costoUnitario: number;
    stock: number;
    unidad: string;
  }): Promise<RecursoMaterial> {
    const recurso = await this.prisma.recursoMaterial.create({
      data: {
        name: data.nombre,
        description: data.descripcion,
        unitCost: data.costoUnitario,
        stock: data.stock,
        unit: data.unidad,
      },
    });

    return {
      id: recurso.id,
      nombre: recurso.name,
      descripcion: recurso.description,
      costoUnitario: Number(recurso.unitCost),
      stock: recurso.stock,
      unidad: recurso.unit,
      cantidadAsignada: 0,
      createdAt: recurso.createdAt,
      updatedAt: recurso.updatedAt,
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
      costoUnitario: number;
      stock: number;
      unidad: string;
    }>
  ): Promise<RecursoMaterial> {
    const recurso = await this.prisma.recursoMaterial.update({
      where: { id },
      data: {
        name: data.nombre,
        description: data.descripcion,
        unitCost: data.costoUnitario,
        stock: data.stock,
        unit: data.unidad,
      },
    });

    return {
      id: recurso.id,
      nombre: recurso.name,
      descripcion: recurso.description,
      costoUnitario: Number(recurso.unitCost),
      stock: recurso.stock,
      unidad: recurso.unit,
      cantidadAsignada: 0,
      createdAt: recurso.createdAt,
      updatedAt: recurso.updatedAt,
    };
  }

  /**
   * Actualiza el stock de un recurso material
   */
  async actualizarStock(id: string, cantidad: number): Promise<void> {
    await this.prisma.recursoMaterial.update({
      where: { id },
      data: { stock: { increment: cantidad } },
    });
  }

  // =====================
  // ASIGNACIÓN DE RECURSOS
  // =====================

  /**
   * Asigna un recurso humano a una orden/actividad
   */
  async asignarRecursoHumano(data: {
    ordenId: string;
    actividadId?: string;
    recursoHumanoId: string;
    horas: number;
  }): Promise<RecursoAsignado> {
    // Obtener costo por hora del recurso
    const recurso = await this.prisma.recursoHumano.findUnique({
      where: { id: data.recursoHumanoId },
    });

    if (!recurso) {
      throw new Error("Recurso humano no encontrado");
    }

    const costo = Number(recurso.costPerHour) * data.horas;

    const asignacion = await this.prisma.recursoAsignado.create({
      data: {
        ordenId: data.ordenId,
        actividadId: data.actividadId,
        recursoHumanoId: data.recursoHumanoId,
        quantity: data.horas,
        cost: costo,
      },
    });

    return {
      id: asignacion.id,
      ordenId: asignacion.ordenId,
      actividadId: asignacion.actividadId ?? undefined,
      tipo: "HUMANO",
      recursoId: data.recursoHumanoId,
      cantidad: Number(asignacion.quantity),
      costo: Number(asignacion.cost),
      fechaAsignacion: asignacion.assignedAt,
    };
  }

  /**
   * Asigna un recurso material a una orden/actividad
   */
  async asignarRecursoMaterial(data: {
    ordenId: string;
    actividadId?: string;
    recursoMaterialId: string;
    cantidad: number;
  }): Promise<RecursoAsignado> {
    // Obtener costo unitario y verificar stock
    const recurso = await this.prisma.recursoMaterial.findUnique({
      where: { id: data.recursoMaterialId },
    });

    if (!recurso) {
      throw new Error("Recurso material no encontrado");
    }

    if (recurso.stock < data.cantidad) {
      throw new Error(
        `Stock insuficiente. Disponible: ${recurso.stock}, Solicitado: ${data.cantidad}`
      );
    }

    const costo = Number(recurso.unitCost) * data.cantidad;

    // Crear asignación y reducir stock en transacción
    const [asignacion] = await this.prisma.$transaction([
      this.prisma.recursoAsignado.create({
        data: {
          ordenId: data.ordenId,
          actividadId: data.actividadId,
          recursoMaterialId: data.recursoMaterialId,
          quantity: data.cantidad,
          cost: costo,
        },
      }),
      this.prisma.recursoMaterial.update({
        where: { id: data.recursoMaterialId },
        data: { stock: { decrement: data.cantidad } },
      }),
    ]);

    return {
      id: asignacion.id,
      ordenId: asignacion.ordenId,
      actividadId: asignacion.actividadId ?? undefined,
      tipo: "MATERIAL",
      recursoId: data.recursoMaterialId,
      cantidad: Number(asignacion.quantity),
      costo: Number(asignacion.cost),
      fechaAsignacion: asignacion.assignedAt,
    };
  }

  /**
   * Lista las asignaciones de una orden
   */
  async listarAsignacionesOrden(ordenId: string): Promise<RecursoAsignado[]> {
    const asignaciones = await this.prisma.recursoAsignado.findMany({
      where: { ordenId },
      include: {
        recursoHumano: {
          include: { usuario: { select: { name: true } } },
        },
        recursoMaterial: true,
        actividad: { select: { name: true } },
      },
    });

    return asignaciones.map((a) => ({
      id: a.id,
      ordenId: a.ordenId,
      actividadId: a.actividadId ?? undefined,
      actividadNombre: a.actividad?.name,
      tipo: a.recursoHumanoId ? ("HUMANO" as const) : ("MATERIAL" as const),
      recursoId: a.recursoHumanoId ?? a.recursoMaterialId ?? "",
      recursoNombre: a.recursoHumano?.usuario.name ?? a.recursoMaterial?.name ?? "",
      cantidad: Number(a.quantity),
      costo: Number(a.cost),
      fechaAsignacion: a.assignedAt,
    }));
  }

  /**
   * Elimina una asignación
   */
  async eliminarAsignacion(id: string): Promise<void> {
    const asignacion = await this.prisma.recursoAsignado.findUnique({
      where: { id },
    });

    if (!asignacion) {
      throw new Error("Asignación no encontrada");
    }

    // Si es recurso material, devolver al stock
    if (asignacion.recursoMaterialId) {
      await this.prisma.$transaction([
        this.prisma.recursoAsignado.delete({ where: { id } }),
        this.prisma.recursoMaterial.update({
          where: { id: asignacion.recursoMaterialId },
          data: { stock: { increment: Number(asignacion.quantity) } },
        }),
      ]);
    } else {
      await this.prisma.recursoAsignado.delete({ where: { id } });
    }
  }

  // =====================
  // DISPONIBILIDAD
  // =====================

  /**
   * Obtiene la disponibilidad de recursos humanos para un rango de fechas
   */
  async obtenerDisponibilidad(
    fechaInicio: Date,
    fechaFin: Date
  ): Promise<
    {
      recursoId: string;
      nombre: string;
      horasDisponibles: number;
      horasAsignadas: number;
      porcentajeOcupacion: number;
    }[]
  > {
    const recursos = await this.prisma.recursoHumano.findMany({
      include: {
        usuario: { select: { name: true } },
        asignaciones: {
          where: {
            orden: {
              startDate: { lte: fechaFin },
              endDate: { gte: fechaInicio },
            },
          },
        },
      },
    });

    // Calcular días hábiles en el rango
    const diasHabiles = this.calcularDiasHabiles(fechaInicio, fechaFin);
    const horasPorDia = 8; // Asumimos jornada de 8 horas
    const horasTotales = diasHabiles * horasPorDia;

    return recursos.map((r) => {
      const horasAsignadas = r.asignaciones.reduce(
        (sum, a) => sum + Number(a.quantity),
        0
      );

      return {
        recursoId: r.id,
        nombre: r.usuario.name,
        horasDisponibles: horasTotales - horasAsignadas,
        horasAsignadas,
        porcentajeOcupacion:
          horasTotales > 0 ? (horasAsignadas / horasTotales) * 100 : 0,
      };
    });
  }

  /**
   * Calcula días hábiles entre dos fechas
   */
  private calcularDiasHabiles(fechaInicio: Date, fechaFin: Date): number {
    let dias = 0;
    const current = new Date(fechaInicio);

    while (current <= fechaFin) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        dias++;
      }
      current.setDate(current.getDate() + 1);
    }

    return dias;
  }

  // =====================
  // COSTOS
  // =====================

  /**
   * Obtiene el resumen de costos de una orden
   */
  async obtenerResumenCostos(ordenId: string): Promise<{
    costoRecursosHumanos: number;
    costoRecursosMateriales: number;
    costoTotal: number;
    presupuesto: number;
    diferencia: number;
  }> {
    const orden = await this.prisma.ordenTrabajo.findUnique({
      where: { id: ordenId },
      include: {
        recursosAsignados: true,
      },
    });

    if (!orden) {
      throw new Error("Orden no encontrada");
    }

    const costoRecursosHumanos = orden.recursosAsignados
      .filter((a) => a.recursoHumanoId)
      .reduce((sum, a) => sum + Number(a.cost), 0);

    const costoRecursosMateriales = orden.recursosAsignados
      .filter((a) => a.recursoMaterialId)
      .reduce((sum, a) => sum + Number(a.cost), 0);

    const costoTotal = costoRecursosHumanos + costoRecursosMateriales;
    const presupuesto = Number(orden.budget);

    return {
      costoRecursosHumanos,
      costoRecursosMateriales,
      costoTotal,
      presupuesto,
      diferencia: presupuesto - costoTotal,
    };
  }
}

