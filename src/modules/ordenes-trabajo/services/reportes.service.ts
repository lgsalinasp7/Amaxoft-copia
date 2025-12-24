/**
 * Servicio de reportes de órdenes de trabajo
 */

import type { TenantPrismaClient } from "@/infrastructure/database";

export interface ReporteProgresoGeneral {
  totalOrdenes: number;
  ordenesPorEstado: {
    estado: string;
    cantidad: number;
    porcentaje: number;
  }[];
  progresoPromedio: number;
  ordenesAtrasadas: number;
  ordenesCriticas: number;
  tendencia: {
    fecha: string;
    completadas: number;
    nuevas: number;
  }[];
}

export interface ReporteCargaTrabajo {
  recursosHumanos: {
    id: string;
    nombre: string;
    horasAsignadas: number;
    horasTrabajadas: number;
    horasDisponibles: number;
    porcentajeOcupacion: number;
    ordenesAsignadas: number;
    actividadesEnProgreso: number;
  }[];
  promedioCargaEquipo: number;
  recursoMasOcupado: string;
  recursoMenosOcupado: string;
}

export interface ReporteProyectosAtrasados {
  ordenes: {
    id: string;
    numero: string;
    nombre: string;
    fechaFinEstimada: Date;
    diasAtraso: number;
    progreso: number;
    propietarioNombre: string;
    actividadesPendientes: number;
  }[];
  totalAtrasadas: number;
  promedioDiasAtraso: number;
  impactoPresupuestario: number;
}

export interface ReporteTiempoVsEstimado {
  ordenes: {
    id: string;
    numero: string;
    nombre: string;
    horasEstimadas: number;
    horasReales: number;
    diferencia: number;
    porcentajeDesviacion: number;
    estado: string;
  }[];
  promedioDesviacion: number;
  ordenesSubestimadas: number;
  ordenesSobreestimadas: number;
  totalHorasEstimadas: number;
  totalHorasReales: number;
}

export interface ReporteCostos {
  resumenGeneral: {
    presupuestoTotal: number;
    costoTotal: number;
    diferencia: number;
    porcentajeEjecucion: number;
  };
  porCategoria: {
    categoria: string;
    presupuesto: number;
    costo: number;
    diferencia: number;
  }[];
  porOrden: {
    id: string;
    numero: string;
    nombre: string;
    presupuesto: number;
    costoRecursosHumanos: number;
    costoRecursosMateriales: number;
    costoTotal: number;
    diferencia: number;
    estado: string;
  }[];
  tendenciaMensual: {
    mes: string;
    presupuesto: number;
    costo: number;
  }[];
}

export class ReportesService {
  constructor(private prisma: TenantPrismaClient) {}

  /**
   * Genera reporte de progreso general
   */
  async generarProgresoGeneral(
    fechaInicio?: Date,
    fechaFin?: Date
  ): Promise<ReporteProgresoGeneral> {
    const where = {
      ...(fechaInicio && { startDate: { gte: fechaInicio } }),
      ...(fechaFin && { endDate: { lte: fechaFin } }),
    };

    const ordenes = await this.prisma.ordenTrabajo.findMany({
      where,
      include: {
        actividades: true,
      },
    });

    const totalOrdenes = ordenes.length;

    // Agrupar por estado
    const porEstado = ordenes.reduce(
      (acc, o) => {
        acc[o.status] = (acc[o.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const ordenesPorEstado = Object.entries(porEstado).map(([estado, cantidad]) => ({
      estado,
      cantidad,
      porcentaje: totalOrdenes > 0 ? (cantidad / totalOrdenes) * 100 : 0,
    }));

    // Calcular progreso promedio basado en actividades
    const progresoPromedio =
      ordenes.length > 0
        ? ordenes.reduce((sum, o) => {
            const totalAct = o.actividades.length;
            const completadas = o.actividades.filter(
              (a) => a.status === "COMPLETADA"
            ).length;
            return sum + (totalAct > 0 ? (completadas / totalAct) * 100 : 0);
          }, 0) / ordenes.length
        : 0;

    // Contar órdenes atrasadas
    const hoy = new Date();
    const ordenesAtrasadas = ordenes.filter(
      (o) =>
        o.endDate &&
        o.endDate < hoy &&
        o.status !== "COMPLETADA" &&
        o.status !== "CANCELADA"
    ).length;

    // Órdenes críticas (muy atrasadas o con progreso muy bajo)
    const ordenesCriticas = ordenes.filter((o) => {
      if (o.status === "COMPLETADA" || o.status === "CANCELADA") return false;
      const totalAct = o.actividades.length;
      const completadas = o.actividades.filter(
        (a) => a.status === "COMPLETADA"
      ).length;
      const progreso = totalAct > 0 ? (completadas / totalAct) * 100 : 0;

      // Crítica si está muy atrasada o tiene muy bajo progreso
      const diasAtraso = o.endDate
        ? Math.ceil((hoy.getTime() - o.endDate.getTime()) / (1000 * 60 * 60 * 24))
        : 0;

      return diasAtraso > 7 || (progreso < 30 && diasAtraso > 0);
    }).length;

    // Tendencia últimos 7 días
    const tendencia = [];
    for (let i = 6; i >= 0; i--) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - i);
      fecha.setHours(0, 0, 0, 0);

      const fechaSig = new Date(fecha);
      fechaSig.setDate(fechaSig.getDate() + 1);

      const completadas = ordenes.filter(
        (o) =>
          o.status === "COMPLETADA" &&
          o.updatedAt >= fecha &&
          o.updatedAt < fechaSig
      ).length;

      const nuevas = ordenes.filter(
        (o) => o.createdAt >= fecha && o.createdAt < fechaSig
      ).length;

      tendencia.push({
        fecha: fecha.toLocaleDateString("es-CO", { weekday: "short", day: "numeric" }),
        completadas,
        nuevas,
      });
    }

    return {
      totalOrdenes,
      ordenesPorEstado,
      progresoPromedio: Math.round(progresoPromedio),
      ordenesAtrasadas,
      ordenesCriticas,
      tendencia,
    };
  }

  /**
   * Genera reporte de carga de trabajo
   */
  async generarCargaTrabajo(): Promise<ReporteCargaTrabajo> {
    const recursosHumanos = await this.prisma.recursoHumano.findMany({
      include: {
        usuario: { select: { name: true } },
        asignaciones: {
          include: {
            orden: {
              select: { status: true },
            },
            actividad: {
              select: { status: true },
            },
          },
        },
        registrosHoras: true,
      },
    });

    // Calcular horas disponibles (asumiendo 40 horas semanales)
    const horasSemanales = 40;

    const datosRecursos = recursosHumanos.map((r) => {
      const horasAsignadas = r.asignaciones.reduce(
        (sum, a) => sum + Number(a.quantity),
        0
      );
      const horasTrabajadas = r.registrosHoras.reduce(
        (sum, reg) => sum + Number(reg.hoursLogged),
        0
      );
      const horasDisponibles = Math.max(0, horasSemanales - horasAsignadas);
      const porcentajeOcupacion =
        horasSemanales > 0 ? (horasAsignadas / horasSemanales) * 100 : 0;

      const ordenesActivas = new Set(
        r.asignaciones
          .filter(
            (a) =>
              a.orden.status !== "COMPLETADA" && a.orden.status !== "CANCELADA"
          )
          .map((a) => a.ordenId)
      );

      const actividadesEnProgreso = r.asignaciones.filter(
        (a) => a.actividad?.status === "EN_PROGRESO"
      ).length;

      return {
        id: r.id,
        nombre: r.usuario.name,
        horasAsignadas,
        horasTrabajadas,
        horasDisponibles,
        porcentajeOcupacion: Math.round(porcentajeOcupacion),
        ordenesAsignadas: ordenesActivas.size,
        actividadesEnProgreso,
      };
    });

    const promedioCargaEquipo =
      datosRecursos.length > 0
        ? datosRecursos.reduce((sum, r) => sum + r.porcentajeOcupacion, 0) /
          datosRecursos.length
        : 0;

    const recursoMasOcupado =
      datosRecursos.length > 0
        ? datosRecursos.reduce((max, r) =>
            r.porcentajeOcupacion > max.porcentajeOcupacion ? r : max
          ).nombre
        : "N/A";

    const recursoMenosOcupado =
      datosRecursos.length > 0
        ? datosRecursos.reduce((min, r) =>
            r.porcentajeOcupacion < min.porcentajeOcupacion ? r : min
          ).nombre
        : "N/A";

    return {
      recursosHumanos: datosRecursos,
      promedioCargaEquipo: Math.round(promedioCargaEquipo),
      recursoMasOcupado,
      recursoMenosOcupado,
    };
  }

  /**
   * Genera reporte de proyectos atrasados
   */
  async generarProyectosAtrasados(): Promise<ReporteProyectosAtrasados> {
    const hoy = new Date();

    const ordenesAtrasadas = await this.prisma.ordenTrabajo.findMany({
      where: {
        endDate: { lt: hoy },
        status: { notIn: ["COMPLETADA", "CANCELADA"] },
      },
      include: {
        owner: { select: { name: true } },
        actividades: {
          where: { status: { notIn: ["COMPLETADA", "CANCELADA"] } },
        },
        recursosAsignados: true,
      },
      orderBy: { endDate: "asc" },
    });

    const ordenes = ordenesAtrasadas.map((o) => {
      const diasAtraso = Math.ceil(
        (hoy.getTime() - (o.endDate?.getTime() ?? hoy.getTime())) /
          (1000 * 60 * 60 * 24)
      );

      const totalAct = o.actividades.length;
      const completadas = o.actividades.filter(
        (a) => a.status === "COMPLETADA"
      ).length;
      const progreso = totalAct > 0 ? (completadas / totalAct) * 100 : 0;

      return {
        id: o.id,
        numero: o.consecutiveNumber,
        nombre: o.name,
        fechaFinEstimada: o.endDate ?? hoy,
        diasAtraso,
        progreso: Math.round(progreso),
        propietarioNombre: o.owner.name,
        actividadesPendientes: o.actividades.length,
      };
    });

    const totalAtrasadas = ordenes.length;
    const promedioDiasAtraso =
      totalAtrasadas > 0
        ? ordenes.reduce((sum, o) => sum + o.diasAtraso, 0) / totalAtrasadas
        : 0;

    // Impacto presupuestario (costo adicional estimado por atraso)
    const impactoPresupuestario = ordenesAtrasadas.reduce((sum, o) => {
      const costoAsignado = o.recursosAsignados.reduce(
        (s, r) => s + Number(r.cost),
        0
      );
      const diasAtraso = Math.ceil(
        (hoy.getTime() - (o.endDate?.getTime() ?? hoy.getTime())) /
          (1000 * 60 * 60 * 24)
      );
      // Estimación: 5% del costo por cada día de atraso
      return sum + costoAsignado * 0.05 * diasAtraso;
    }, 0);

    return {
      ordenes,
      totalAtrasadas,
      promedioDiasAtraso: Math.round(promedioDiasAtraso),
      impactoPresupuestario: Math.round(impactoPresupuestario),
    };
  }

  /**
   * Genera reporte de tiempo vs estimado
   */
  async generarTiempoVsEstimado(): Promise<ReporteTiempoVsEstimado> {
    const ordenes = await this.prisma.ordenTrabajo.findMany({
      include: {
        recursosAsignados: {
          where: { recursoHumanoId: { not: null } },
        },
        actividades: {
          include: {
            registrosHoras: true,
          },
        },
      },
    });

    const datosOrdenes = ordenes.map((o) => {
      const horasEstimadas = o.recursosAsignados.reduce(
        (sum, r) => sum + Number(r.quantity),
        0
      );

      const horasReales = o.actividades.reduce(
        (sum, a) =>
          sum +
          a.registrosHoras.reduce(
            (s, r) => s + Number(r.hoursLogged),
            0
          ),
        0
      );

      const diferencia = horasReales - horasEstimadas;
      const porcentajeDesviacion =
        horasEstimadas > 0 ? (diferencia / horasEstimadas) * 100 : 0;

      return {
        id: o.id,
        numero: o.consecutiveNumber,
        nombre: o.name,
        horasEstimadas,
        horasReales,
        diferencia,
        porcentajeDesviacion: Math.round(porcentajeDesviacion),
        estado: o.status,
      };
    });

    const promedioDesviacion =
      datosOrdenes.length > 0
        ? datosOrdenes.reduce((sum, o) => sum + o.porcentajeDesviacion, 0) /
          datosOrdenes.length
        : 0;

    const ordenesSubestimadas = datosOrdenes.filter(
      (o) => o.diferencia > 0
    ).length;
    const ordenesSobreestimadas = datosOrdenes.filter(
      (o) => o.diferencia < 0
    ).length;

    const totalHorasEstimadas = datosOrdenes.reduce(
      (sum, o) => sum + o.horasEstimadas,
      0
    );
    const totalHorasReales = datosOrdenes.reduce(
      (sum, o) => sum + o.horasReales,
      0
    );

    return {
      ordenes: datosOrdenes,
      promedioDesviacion: Math.round(promedioDesviacion),
      ordenesSubestimadas,
      ordenesSobreestimadas,
      totalHorasEstimadas,
      totalHorasReales,
    };
  }

  /**
   * Genera reporte de costos
   */
  async generarCostos(
    fechaInicio?: Date,
    fechaFin?: Date
  ): Promise<ReporteCostos> {
    const where = {
      ...(fechaInicio && { startDate: { gte: fechaInicio } }),
      ...(fechaFin && { endDate: { lte: fechaFin } }),
    };

    const ordenes = await this.prisma.ordenTrabajo.findMany({
      where,
      include: {
        recursosAsignados: {
          include: {
            recursoHumano: true,
            recursoMaterial: true,
          },
        },
      },
    });

    // Resumen general
    const presupuestoTotal = ordenes.reduce(
      (sum, o) => sum + Number(o.budget),
      0
    );
    const costoTotal = ordenes.reduce(
      (sum, o) =>
        sum + o.recursosAsignados.reduce((s, r) => s + Number(r.cost), 0),
      0
    );
    const diferencia = presupuestoTotal - costoTotal;
    const porcentajeEjecucion =
      presupuestoTotal > 0 ? (costoTotal / presupuestoTotal) * 100 : 0;

    // Por categoría (humanos vs materiales)
    const costoHumanos = ordenes.reduce(
      (sum, o) =>
        sum +
        o.recursosAsignados
          .filter((r) => r.recursoHumanoId)
          .reduce((s, r) => s + Number(r.cost), 0),
      0
    );
    const costoMateriales = ordenes.reduce(
      (sum, o) =>
        sum +
        o.recursosAsignados
          .filter((r) => r.recursoMaterialId)
          .reduce((s, r) => s + Number(r.cost), 0),
      0
    );

    const porCategoria = [
      {
        categoria: "Recursos Humanos",
        presupuesto: presupuestoTotal * 0.7, // Asumiendo 70% para humanos
        costo: costoHumanos,
        diferencia: presupuestoTotal * 0.7 - costoHumanos,
      },
      {
        categoria: "Recursos Materiales",
        presupuesto: presupuestoTotal * 0.3, // Asumiendo 30% para materiales
        costo: costoMateriales,
        diferencia: presupuestoTotal * 0.3 - costoMateriales,
      },
    ];

    // Por orden
    const porOrden = ordenes.map((o) => {
      const costoRecursosHumanos = o.recursosAsignados
        .filter((r) => r.recursoHumanoId)
        .reduce((sum, r) => sum + Number(r.cost), 0);
      const costoRecursosMateriales = o.recursosAsignados
        .filter((r) => r.recursoMaterialId)
        .reduce((sum, r) => sum + Number(r.cost), 0);
      const costoTotalOrden = costoRecursosHumanos + costoRecursosMateriales;

      return {
        id: o.id,
        numero: o.consecutiveNumber,
        nombre: o.name,
        presupuesto: Number(o.budget),
        costoRecursosHumanos,
        costoRecursosMateriales,
        costoTotal: costoTotalOrden,
        diferencia: Number(o.budget) - costoTotalOrden,
        estado: o.status,
      };
    });

    // Tendencia mensual (últimos 6 meses)
    const tendenciaMensual = [];
    for (let i = 5; i >= 0; i--) {
      const fecha = new Date();
      fecha.setMonth(fecha.getMonth() - i);
      const mes = fecha.toLocaleDateString("es-CO", { month: "short", year: "2-digit" });

      const ordenesDelMes = ordenes.filter((o) => {
        const mesOrden = o.createdAt.getMonth();
        const yearOrden = o.createdAt.getFullYear();
        return mesOrden === fecha.getMonth() && yearOrden === fecha.getFullYear();
      });

      const presupuestoMes = ordenesDelMes.reduce(
        (sum, o) => sum + Number(o.budget),
        0
      );
      const costoMes = ordenesDelMes.reduce(
        (sum, o) =>
          sum + o.recursosAsignados.reduce((s, r) => s + Number(r.cost), 0),
        0
      );

      tendenciaMensual.push({
        mes,
        presupuesto: presupuestoMes,
        costo: costoMes,
      });
    }

    return {
      resumenGeneral: {
        presupuestoTotal,
        costoTotal,
        diferencia,
        porcentajeEjecucion: Math.round(porcentajeEjecucion),
      },
      porCategoria,
      porOrden,
      tendenciaMensual,
    };
  }

  /**
   * Genera un dashboard resumido
   */
  async generarDashboard(): Promise<{
    progresoGeneral: ReporteProgresoGeneral;
    cargaTrabajo: ReporteCargaTrabajo;
    proyectosAtrasados: { totalAtrasadas: number; promedioDiasAtraso: number };
    costos: { presupuestoTotal: number; costoTotal: number; diferencia: number };
  }> {
    const [progresoGeneral, cargaTrabajo, proyectosAtrasados, costos] =
      await Promise.all([
        this.generarProgresoGeneral(),
        this.generarCargaTrabajo(),
        this.generarProyectosAtrasados(),
        this.generarCostos(),
      ]);

    return {
      progresoGeneral,
      cargaTrabajo,
      proyectosAtrasados: {
        totalAtrasadas: proyectosAtrasados.totalAtrasadas,
        promedioDiasAtraso: proyectosAtrasados.promedioDiasAtraso,
      },
      costos: {
        presupuestoTotal: costos.resumenGeneral.presupuestoTotal,
        costoTotal: costos.resumenGeneral.costoTotal,
        diferencia: costos.resumenGeneral.diferencia,
      },
    };
  }
}

