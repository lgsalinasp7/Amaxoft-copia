/**
 * Repository para Valor Ganado (EVM)
 */

import type {
  ValorGanado,
  CreateValorGanadoDTO,
  UpdateValorGanadoDTO,
  EVMCalculado,
  EVMChartDataPoint,
} from "../types";

type TenantPrismaClient = any;

export class EVMRepository {
  private prisma: TenantPrismaClient;

  constructor(prismaClient: TenantPrismaClient) {
    this.prisma = prismaClient;
  }

  // ============================================
  // CRUD
  // ============================================

  /**
   * Crear registro de valor ganado
   */
  async create(data: CreateValorGanadoDTO): Promise<ValorGanado> {
    // Calcular métricas derivadas
    const calculado = this.calcularMetricas(data.pv, data.ev, data.ac);

    return this.prisma.valorGanado.create({
      data: {
        ...data,
        sv: calculado.sv,
        cv: calculado.cv,
        spi: calculado.spi,
        cpi: calculado.cpi,
      },
    });
  }

  /**
   * Obtener registro por ID
   */
  async findById(id: string): Promise<ValorGanado | null> {
    return this.prisma.valorGanado.findUnique({
      where: { id },
    });
  }

  /**
   * Obtener registro por proyecto y fecha
   */
  async findByProyectoYFecha(proyectoId: string, fecha: Date): Promise<ValorGanado | null> {
    return this.prisma.valorGanado.findUnique({
      where: {
        proyectoId_fecha: {
          proyectoId,
          fecha,
        },
      },
    });
  }

  /**
   * Actualizar registro
   */
  async update(id: string, data: UpdateValorGanadoDTO): Promise<ValorGanado> {
    const registro = await this.findById(id);
    if (!registro) throw new Error("Registro no encontrado");

    const pv = data.pv ?? registro.pv;
    const ev = data.ev ?? registro.ev;
    const ac = data.ac ?? registro.ac;

    const calculado = this.calcularMetricas(Number(pv), Number(ev), Number(ac));

    return this.prisma.valorGanado.update({
      where: { id },
      data: {
        ...data,
        sv: calculado.sv,
        cv: calculado.cv,
        spi: calculado.spi,
        cpi: calculado.cpi,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Eliminar registro
   */
  async delete(id: string): Promise<void> {
    await this.prisma.valorGanado.delete({
      where: { id },
    });
  }

  // ============================================
  // CONSULTAS
  // ============================================

  /**
   * Obtener historial de EVM del proyecto
   */
  async findByProyecto(proyectoId: string): Promise<ValorGanado[]> {
    return this.prisma.valorGanado.findMany({
      where: { proyectoId },
      orderBy: { fecha: "asc" },
    });
  }

  /**
   * Obtener último registro de EVM
   */
  async findUltimo(proyectoId: string): Promise<ValorGanado | null> {
    return this.prisma.valorGanado.findFirst({
      where: { proyectoId },
      orderBy: { fecha: "desc" },
    });
  }

  /**
   * Obtener registros en un rango de fechas
   */
  async findByRango(proyectoId: string, fechaInicio: Date, fechaFin: Date): Promise<ValorGanado[]> {
    return this.prisma.valorGanado.findMany({
      where: {
        proyectoId,
        fecha: {
          gte: fechaInicio,
          lte: fechaFin,
        },
      },
      orderBy: { fecha: "asc" },
    });
  }

  // ============================================
  // CÁLCULOS EVM
  // ============================================

  /**
   * Calcular métricas derivadas de EVM
   */
  calcularMetricas(pv: number, ev: number, ac: number): EVMCalculado {
    // Varianzas
    const sv = ev - pv; // Schedule Variance
    const cv = ev - ac; // Cost Variance

    // Índices (evitar división por cero)
    const spi = pv !== 0 ? ev / pv : 0; // Schedule Performance Index
    const cpi = ac !== 0 ? ev / ac : 0; // Cost Performance Index

    // Para proyecciones, necesitamos el BAC (Budget At Completion)
    // Por ahora, retornamos valores parciales
    const bac = 0; // Se obtiene del proyecto
    const eac = cpi !== 0 ? bac / cpi : bac;
    const etc = eac - ac;
    const vac = bac - eac;
    const tcpi = bac - ac !== 0 ? (bac - ev) / (bac - ac) : 0;

    // Interpretaciones
    const interpretaciones = this.interpretar(spi, cpi);

    return {
      pv,
      ev,
      ac,
      sv,
      cv,
      spi,
      cpi,
      bac,
      eac,
      etc,
      vac,
      tcpi,
      interpretaciones,
    };
  }

  /**
   * Calcular EVM completo con proyecciones
   */
  async calcularEVMCompleto(proyectoId: string): Promise<EVMCalculado | null> {
    // Obtener datos del proyecto
    const proyecto = await this.prisma.proyecto.findUnique({
      where: { id: proyectoId },
      select: {
        presupuestoEstimado: true,
        costoReal: true,
        porcentajeAvance: true,
      },
    });

    if (!proyecto || !proyecto.presupuestoEstimado) return null;

    const bac = Number(proyecto.presupuestoEstimado);
    const ac = Number(proyecto.costoReal || 0);
    const porcentaje = proyecto.porcentajeAvance || 0;

    // Calcular EV basado en porcentaje de avance
    const ev = (bac * porcentaje) / 100;

    // Obtener PV (Planned Value)
    // Idealmente se calcula basado en el cronograma planificado
    // Por simplicidad, usamos el BAC distribuido linealmente
    const pv = await this.calcularPV(proyectoId, bac);

    // Varianzas
    const sv = ev - pv;
    const cv = ev - ac;

    // Índices
    const spi = pv !== 0 ? ev / pv : 1;
    const cpi = ac !== 0 ? ev / ac : 1;

    // Proyecciones
    const eac = cpi !== 0 ? bac / cpi : bac;
    const etc = eac - ac;
    const vac = bac - eac;
    const tcpi = bac - ac !== 0 ? (bac - ev) / (bac - ac) : 0;

    const interpretaciones = this.interpretar(spi, cpi);

    return {
      pv,
      ev,
      ac,
      sv,
      cv,
      spi,
      cpi,
      bac,
      eac,
      etc,
      vac,
      tcpi,
      interpretaciones,
    };
  }

  /**
   * Calcular Planned Value basado en cronograma
   */
  private async calcularPV(proyectoId: string, bac: number): Promise<number> {
    const proyecto = await this.prisma.proyecto.findUnique({
      where: { id: proyectoId },
      select: {
        fechaInicio: true,
        fechaFinEstimada: true,
      },
    });

    if (!proyecto?.fechaInicio || !proyecto?.fechaFinEstimada) {
      return bac; // Si no hay fechas, asumimos que todo debería estar completado
    }

    const fechaInicio = new Date(proyecto.fechaInicio);
    const fechaFin = new Date(proyecto.fechaFinEstimada);
    const hoy = new Date();

    // Si ya pasó la fecha fin, el PV debería ser el 100%
    if (hoy >= fechaFin) return bac;

    // Si aún no ha iniciado, PV es 0
    if (hoy < fechaInicio) return 0;

    // Calcular proporción lineal
    const duracionTotal = fechaFin.getTime() - fechaInicio.getTime();
    const transcurrido = hoy.getTime() - fechaInicio.getTime();
    const proporcion = transcurrido / duracionTotal;

    return bac * proporcion;
  }

  /**
   * Interpretar indicadores EVM
   */
  private interpretar(
    spi: number,
    cpi: number
  ): {
    cronograma: "ADELANTADO" | "A_TIEMPO" | "ATRASADO";
    costo: "BAJO_PRESUPUESTO" | "EN_PRESUPUESTO" | "SOBRE_PRESUPUESTO";
    salud: "EXCELENTE" | "BUENO" | "REGULAR" | "CRITICO";
    recomendaciones: string[];
  } {
    // Interpretación del cronograma
    let cronograma: "ADELANTADO" | "A_TIEMPO" | "ATRASADO";
    if (spi > 1.05) cronograma = "ADELANTADO";
    else if (spi >= 0.95) cronograma = "A_TIEMPO";
    else cronograma = "ATRASADO";

    // Interpretación del costo
    let costo: "BAJO_PRESUPUESTO" | "EN_PRESUPUESTO" | "SOBRE_PRESUPUESTO";
    if (cpi > 1.05) costo = "BAJO_PRESUPUESTO";
    else if (cpi >= 0.95) costo = "EN_PRESUPUESTO";
    else costo = "SOBRE_PRESUPUESTO";

    // Salud general
    let salud: "EXCELENTE" | "BUENO" | "REGULAR" | "CRITICO";
    const indicadorCombinado = (spi + cpi) / 2;
    if (indicadorCombinado >= 1.0) salud = "EXCELENTE";
    else if (indicadorCombinado >= 0.9) salud = "BUENO";
    else if (indicadorCombinado >= 0.8) salud = "REGULAR";
    else salud = "CRITICO";

    // Recomendaciones
    const recomendaciones: string[] = [];

    if (spi < 0.9) {
      recomendaciones.push(
        "El proyecto está significativamente atrasado. Considerar agregar recursos o reducir alcance."
      );
    }
    if (cpi < 0.9) {
      recomendaciones.push(
        "Los costos están por encima del presupuesto. Revisar eficiencia y gastos."
      );
    }
    if (spi < 0.8 && cpi < 0.8) {
      recomendaciones.push(
        "ALERTA CRÍTICA: Proyecto en riesgo serio. Requiere intervención inmediata."
      );
    }
    if (spi > 1.1 && cpi > 1.1) {
      recomendaciones.push(
        "Excelente desempeño. Documentar mejores prácticas para futuros proyectos."
      );
    }

    return { cronograma, costo, salud, recomendaciones };
  }

  // ============================================
  // DATOS PARA GRÁFICOS
  // ============================================

  /**
   * Obtener datos para gráfico de curva S
   */
  async getChartData(proyectoId: string): Promise<EVMChartDataPoint[]> {
    const registros = await this.findByProyecto(proyectoId);
    const proyecto = await this.prisma.proyecto.findUnique({
      where: { id: proyectoId },
      select: { presupuestoEstimado: true },
    });

    const bac = proyecto?.presupuestoEstimado ? Number(proyecto.presupuestoEstimado) : undefined;

    return registros.map((r: ValorGanado) => ({
      fecha: r.fecha,
      pv: Number(r.pv),
      ev: Number(r.ev),
      ac: Number(r.ac),
      bac,
    }));
  }

  /**
   * Obtener datos para gráfico SPI/CPI
   */
  async getSPICPIChartData(
    proyectoId: string
  ): Promise<{ fecha: Date; spi: number; cpi: number }[]> {
    const registros = await this.findByProyecto(proyectoId);

    return registros.map((r: ValorGanado) => ({
      fecha: r.fecha,
      spi: Number(r.spi || 1),
      cpi: Number(r.cpi || 1),
    }));
  }
}
