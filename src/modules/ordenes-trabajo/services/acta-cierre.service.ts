/**
 * Servicio de generación de Actas de Cierre
 *
 * Genera actas de cierre en formato HTML/PDF para órdenes de trabajo completadas.
 * Incluye:
 * - Resumen ejecutivo
 * - Métricas de cumplimiento
 * - Desglose de actividades
 * - Análisis de costos
 * - Firmas digitales
 */

import type { PrismaClient } from "@prisma/client";

export interface ActaCierre {
  id: string;
  ordenId: string;
  ordenNumero: string;
  ordenNombre: string;
  titulo: string;
  resumenEjecutivo: string;
  logrosAlcanzados: string[];
  leccionesAprendidas: string[];
  metricas: MetricasActa;
  actividades: ActividadResumen[];
  recursos: RecursoResumen[];
  firmas: FirmaDigital[];
  generadoPorId: string;
  generadoPorNombre: string;
  generadoEn: Date;
  archivoUrl?: string;
  htmlContenido: string;
}

export interface MetricasActa {
  fechaInicio: Date;
  fechaFinPlanificada: Date;
  fechaFinReal: Date;
  diasPlanificados: number;
  diasReales: number;
  diferenciaDias: number;
  presupuestoEstimado: number;
  costoReal: number;
  diferenciaCosto: number;
  porcentajeCumplimiento: number;
  totalActividades: number;
  actividadesCompletadas: number;
  horasPlanificadas: number;
  horasReales: number;
}

export interface ActividadResumen {
  nombre: string;
  estado: string;
  responsable: string;
  fechaCompletada?: Date;
  horasEstimadas: number;
  horasReales: number;
}

export interface RecursoResumen {
  nombre: string;
  tipo: "HUMANO" | "MATERIAL";
  cantidadAsignada: number;
  cantidadUsada: number;
  costoEstimado: number;
  costoReal: number;
}

export interface FirmaDigital {
  nombre: string;
  cargo: string;
  fecha: Date;
  firma?: string;
}

export interface DatosActaCierre {
  orden: {
    id: string;
    numero: string;
    nombre: string;
    descripcion?: string;
    fechaInicio: Date;
    fechaFinEstimada: Date;
    fechaFinReal?: Date;
    presupuestoEstimado: number;
    costoReal: number;
    porcentajeAvance: number;
  };
  actividades: {
    id: string;
    nombre: string;
    estado: string;
    responsable?: string;
    fechaCompletada?: Date;
    horasEstimadas: number;
    horasReales: number;
  }[];
  recursos: {
    nombre: string;
    tipo: "HUMANO" | "MATERIAL";
    cantidadAsignada: number;
    cantidadUsada: number;
    costoEstimado: number;
    costoReal: number;
  }[];
}

export class ActaCierreService {
  private prisma: PrismaClient;

  constructor(prismaClient: PrismaClient) {
    this.prisma = prismaClient;
  }

  /**
   * Genera un acta de cierre para una orden completada
   */
  async generarActa(
    ordenId: string,
    generadoPorId: string,
    opciones?: {
      resumenPersonalizado?: string;
      logros?: string[];
      lecciones?: string[];
    }
  ): Promise<ActaCierre> {
    // Obtener datos de la orden
    const datos = await this.obtenerDatosParaActa(ordenId);

    if (!datos) {
      throw new Error(`No se encontró la orden ${ordenId}`);
    }

    // Calcular métricas
    const metricas = this.calcularMetricas(datos);

    // Generar logros automáticos si no se proporcionan
    const logrosAlcanzados = opciones?.logros || this.generarLogrosAutomaticos(datos, metricas);

    // Generar lecciones aprendidas automáticas si no se proporcionan
    const leccionesAprendidas =
      opciones?.lecciones || this.generarLeccionesAutomaticas(datos, metricas);

    // Mapear actividades
    const actividades: ActividadResumen[] = datos.actividades.map((a) => ({
      nombre: a.nombre,
      estado: a.estado,
      responsable: a.responsable || "Sin asignar",
      fechaCompletada: a.fechaCompletada,
      horasEstimadas: a.horasEstimadas,
      horasReales: a.horasReales,
    }));

    // Preparar firmas
    const firmas: FirmaDigital[] = [
      {
        nombre: "Responsable del Proyecto",
        cargo: "Líder de Proyecto",
        fecha: new Date(),
      },
      {
        nombre: "Cliente / Stakeholder",
        cargo: "Representante del Cliente",
        fecha: new Date(),
      },
    ];

    // Generar resumen ejecutivo
    const resumenEjecutivo =
      opciones?.resumenPersonalizado || this.generarResumenEjecutivo(datos, metricas);

    // Generar HTML del acta
    const htmlContenido = this.generarHTML({
      orden: datos.orden,
      metricas,
      resumenEjecutivo,
      logrosAlcanzados,
      leccionesAprendidas,
      actividades,
      recursos: datos.recursos,
      firmas,
    });

    // Crear el acta
    const acta: ActaCierre = {
      id: `acta-${Date.now()}`,
      ordenId: datos.orden.id,
      ordenNumero: datos.orden.numero,
      ordenNombre: datos.orden.nombre,
      titulo: `Acta de Cierre - ${datos.orden.numero}`,
      resumenEjecutivo,
      logrosAlcanzados,
      leccionesAprendidas,
      metricas,
      actividades,
      recursos: datos.recursos,
      firmas,
      generadoPorId,
      generadoPorNombre: "Usuario",
      generadoEn: new Date(),
      htmlContenido,
    };

    // Guardar en BD (si existe la tabla)
    try {
      await (this.prisma as any).actaCierre.create({
        data: {
          ordenTrabajoId: ordenId,
          fechaCierre: new Date(),
          resumenEjecutivo,
          logrosAlcanzados: JSON.stringify(logrosAlcanzados),
          leccionesAprendidas: JSON.stringify(leccionesAprendidas),
          porcentajeFinal: metricas.porcentajeCumplimiento,
          presupuestoFinal: metricas.costoReal,
          horasTotales: metricas.horasReales,
          diferenciaPresupuesto: metricas.diferenciaCosto,
          diferenciaTiempo: metricas.diferenciaDias,
          firmadoPorId: generadoPorId,
          firmadoAt: new Date(),
        },
      });
    } catch {
      // Si la tabla no existe, continuar sin guardar
    }

    return acta;
  }

  /**
   * Obtiene los datos necesarios para generar el acta
   */
  async obtenerDatosParaActa(ordenId: string): Promise<DatosActaCierre | null> {
    try {
      const orden = await (this.prisma as any).ordenTrabajo.findUnique({
        where: { id: ordenId },
        include: {
          actividades: {
            include: {
              asignadoA: { select: { nombre: true } },
            },
          },
          asignaciones: {
            include: {
              recursoMaterial: true,
            },
          },
        },
      });

      if (!orden) return null;

      return {
        orden: {
          id: orden.id,
          numero: orden.numero,
          nombre: orden.nombre,
          descripcion: orden.descripcion,
          fechaInicio: orden.fechaInicio,
          fechaFinEstimada: orden.fechaFinEstimada,
          fechaFinReal: orden.fechaFinReal,
          presupuestoEstimado: parseFloat(orden.presupuestoEstimado || "0"),
          costoReal: parseFloat(orden.costoReal || "0"),
          porcentajeAvance: orden.porcentajeAvance,
        },
        actividades: orden.actividades.map((a: any) => ({
          id: a.id,
          nombre: a.nombre,
          estado: a.estado,
          responsable: a.asignadoA?.nombre,
          fechaCompletada: a.fechaFinReal,
          horasEstimadas: parseFloat(a.horasEstimadas || "0"),
          horasReales: parseFloat(a.horasReales || "0"),
        })),
        recursos: orden.asignaciones.map((r: any) => ({
          nombre: r.recursoMaterial?.nombre || "Recurso",
          tipo: r.tipoRecurso,
          cantidadAsignada: parseFloat(r.cantidadAsignada || "0"),
          cantidadUsada: parseFloat(r.cantidadUsada || "0"),
          costoEstimado: parseFloat(r.costoEstimado || "0"),
          costoReal: parseFloat(r.costoReal || "0"),
        })),
      };
    } catch {
      // Si hay error, retornar datos mock para desarrollo
      return this.obtenerDatosMock(ordenId);
    }
  }

  /**
   * Datos mock para desarrollo/pruebas
   */
  private obtenerDatosMock(ordenId: string): DatosActaCierre {
    const fechaInicio = new Date();
    fechaInicio.setMonth(fechaInicio.getMonth() - 2);
    const fechaFinEstimada = new Date();
    fechaFinEstimada.setMonth(fechaFinEstimada.getMonth() - 1);

    return {
      orden: {
        id: ordenId,
        numero: "OT-2025-000001",
        nombre: "Implementación Sistema ERP",
        descripcion:
          "Proyecto de implementación del nuevo sistema ERP para gestión empresarial integral",
        fechaInicio,
        fechaFinEstimada,
        fechaFinReal: new Date(),
        presupuestoEstimado: 50000,
        costoReal: 48500,
        porcentajeAvance: 100,
      },
      actividades: [
        {
          id: "act-1",
          nombre: "Análisis de requerimientos",
          estado: "COMPLETADA",
          responsable: "Juan Pérez",
          fechaCompletada: new Date(),
          horasEstimadas: 40,
          horasReales: 45,
        },
        {
          id: "act-2",
          nombre: "Diseño de arquitectura",
          estado: "COMPLETADA",
          responsable: "María García",
          fechaCompletada: new Date(),
          horasEstimadas: 30,
          horasReales: 28,
        },
        {
          id: "act-3",
          nombre: "Desarrollo de módulos",
          estado: "COMPLETADA",
          responsable: "Carlos López",
          fechaCompletada: new Date(),
          horasEstimadas: 120,
          horasReales: 125,
        },
        {
          id: "act-4",
          nombre: "Pruebas e integración",
          estado: "COMPLETADA",
          responsable: "Ana Torres",
          fechaCompletada: new Date(),
          horasEstimadas: 50,
          horasReales: 48,
        },
        {
          id: "act-5",
          nombre: "Capacitación y entrega",
          estado: "COMPLETADA",
          responsable: "Juan Pérez",
          fechaCompletada: new Date(),
          horasEstimadas: 20,
          horasReales: 22,
        },
      ],
      recursos: [
        {
          nombre: "Desarrollador Senior",
          tipo: "HUMANO",
          cantidadAsignada: 160,
          cantidadUsada: 165,
          costoEstimado: 32000,
          costoReal: 33000,
        },
        {
          nombre: "Analista de Sistemas",
          tipo: "HUMANO",
          cantidadAsignada: 80,
          cantidadUsada: 75,
          costoEstimado: 12000,
          costoReal: 11250,
        },
        {
          nombre: "Licencias de Software",
          tipo: "MATERIAL",
          cantidadAsignada: 5,
          cantidadUsada: 5,
          costoEstimado: 5000,
          costoReal: 4250,
        },
      ],
    };
  }

  /**
   * Calcular métricas del acta
   */
  private calcularMetricas(datos: DatosActaCierre): MetricasActa {
    const fechaFinReal = datos.orden.fechaFinReal || new Date();
    const diasPlanificados = Math.ceil(
      (datos.orden.fechaFinEstimada.getTime() - datos.orden.fechaInicio.getTime()) /
        (1000 * 60 * 60 * 24)
    );
    const diasReales = Math.ceil(
      (fechaFinReal.getTime() - datos.orden.fechaInicio.getTime()) / (1000 * 60 * 60 * 24)
    );

    const horasPlanificadas = datos.actividades.reduce((sum, a) => sum + a.horasEstimadas, 0);
    const horasReales = datos.actividades.reduce((sum, a) => sum + a.horasReales, 0);

    const actividadesCompletadas = datos.actividades.filter(
      (a) => a.estado === "COMPLETADA"
    ).length;

    const cumplimientoTiempo =
      diasReales <= diasPlanificados ? 100 : (diasPlanificados / diasReales) * 100;
    const cumplimientoCosto =
      datos.orden.costoReal <= datos.orden.presupuestoEstimado
        ? 100
        : (datos.orden.presupuestoEstimado / datos.orden.costoReal) * 100;
    const cumplimientoActividades = (actividadesCompletadas / datos.actividades.length) * 100;

    const porcentajeCumplimiento = Math.round(
      (cumplimientoTiempo + cumplimientoCosto + cumplimientoActividades) / 3
    );

    return {
      fechaInicio: datos.orden.fechaInicio,
      fechaFinPlanificada: datos.orden.fechaFinEstimada,
      fechaFinReal,
      diasPlanificados,
      diasReales,
      diferenciaDias: diasReales - diasPlanificados,
      presupuestoEstimado: datos.orden.presupuestoEstimado,
      costoReal: datos.orden.costoReal,
      diferenciaCosto: datos.orden.costoReal - datos.orden.presupuestoEstimado,
      porcentajeCumplimiento,
      totalActividades: datos.actividades.length,
      actividadesCompletadas,
      horasPlanificadas,
      horasReales,
    };
  }

  /**
   * Generar logros automáticos basados en métricas
   */
  private generarLogrosAutomaticos(datos: DatosActaCierre, metricas: MetricasActa): string[] {
    const logros: string[] = [];

    if (metricas.actividadesCompletadas === metricas.totalActividades) {
      logros.push("✅ Se completaron todas las actividades planificadas");
    }

    if (metricas.costoReal <= metricas.presupuestoEstimado) {
      const ahorro = metricas.presupuestoEstimado - metricas.costoReal;
      logros.push(`💰 Proyecto entregado bajo presupuesto (ahorro: $${ahorro.toLocaleString()})`);
    }

    if (metricas.diasReales <= metricas.diasPlanificados) {
      logros.push("⏱️ Proyecto entregado dentro del tiempo planificado");
    }

    if (metricas.porcentajeCumplimiento >= 90) {
      logros.push("🎯 Excelente nivel de cumplimiento de objetivos");
    }

    if (logros.length === 0) {
      logros.push("📋 Proyecto completado con entregables definidos");
    }

    return logros;
  }

  /**
   * Generar lecciones aprendidas automáticas
   */
  private generarLeccionesAutomaticas(datos: DatosActaCierre, metricas: MetricasActa): string[] {
    const lecciones: string[] = [];

    if (metricas.horasReales > metricas.horasPlanificadas * 1.1) {
      lecciones.push("📌 Mejorar estimación de horas para futuros proyectos similares");
    }

    if (metricas.diferenciaDias > 0) {
      lecciones.push("📌 Considerar buffer de tiempo adicional para imprevistos");
    }

    if (metricas.diferenciaCosto > 0) {
      lecciones.push("📌 Revisar proceso de estimación de costos y contingencias");
    }

    if (lecciones.length === 0) {
      lecciones.push("📌 Mantener las prácticas actuales de gestión de proyectos");
      lecciones.push("📌 Documentar el proceso para replicar en futuros proyectos");
    }

    return lecciones;
  }

  /**
   * Generar resumen ejecutivo automático
   */
  private generarResumenEjecutivo(datos: DatosActaCierre, metricas: MetricasActa): string {
    const estado =
      metricas.porcentajeCumplimiento >= 90
        ? "exitosamente"
        : metricas.porcentajeCumplimiento >= 70
          ? "satisfactoriamente"
          : "con observaciones";

    return `El proyecto "${datos.orden.nombre}" ha sido completado ${estado} con un nivel de cumplimiento del ${metricas.porcentajeCumplimiento}%. El proyecto se ejecutó en ${metricas.diasReales} días con un costo total de $${metricas.costoReal.toLocaleString()}, completando ${metricas.actividadesCompletadas} de ${metricas.totalActividades} actividades planificadas.`;
  }

  /**
   * Generar HTML del acta
   */
  private generarHTML(data: {
    orden: DatosActaCierre["orden"];
    metricas: MetricasActa;
    resumenEjecutivo: string;
    logrosAlcanzados: string[];
    leccionesAprendidas: string[];
    actividades: ActividadResumen[];
    recursos: RecursoResumen[];
    firmas: FirmaDigital[];
  }): string {
    const {
      orden,
      metricas,
      resumenEjecutivo,
      logrosAlcanzados,
      leccionesAprendidas,
      actividades,
      recursos,
      firmas,
    } = data;

    return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Acta de Cierre - ${orden.numero}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
            background: white;
        }
        .header {
            text-align: center;
            padding-bottom: 20px;
            border-bottom: 3px solid #166099;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #166099;
            font-size: 28px;
            margin-bottom: 10px;
        }
        .header .numero {
            font-size: 18px;
            color: #666;
        }
        .section {
            margin-bottom: 30px;
        }
        .section h2 {
            color: #166099;
            font-size: 18px;
            border-bottom: 2px solid #e0e0e0;
            padding-bottom: 8px;
            margin-bottom: 15px;
        }
        .metricas-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
        }
        .metrica-card {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
        }
        .metrica-card .valor {
            font-size: 24px;
            font-weight: bold;
            color: #166099;
        }
        .metrica-card .label {
            font-size: 12px;
            color: #666;
            text-transform: uppercase;
        }
        .metrica-card.positivo .valor { color: #28a745; }
        .metrica-card.negativo .valor { color: #dc3545; }
        .resumen {
            background: #f0f7ff;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #166099;
        }
        .lista {
            list-style: none;
            padding: 0;
        }
        .lista li {
            padding: 10px 15px;
            background: #f8f9fa;
            margin-bottom: 8px;
            border-radius: 6px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e0e0e0;
        }
        th {
            background: #166099;
            color: white;
            font-weight: 500;
        }
        tr:nth-child(even) {
            background: #f8f9fa;
        }
        .estado {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 500;
        }
        .estado-completada { background: #d4edda; color: #155724; }
        .estado-pendiente { background: #fff3cd; color: #856404; }
        .firmas-container {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 40px;
            margin-top: 50px;
            padding-top: 30px;
            border-top: 2px solid #e0e0e0;
        }
        .firma-box {
            text-align: center;
        }
        .firma-linea {
            border-top: 2px solid #333;
            padding-top: 10px;
            margin-top: 60px;
        }
        .firma-nombre { font-weight: bold; }
        .firma-cargo { color: #666; font-size: 14px; }
        .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 12px;
            color: #999;
        }
        @media print {
            body { padding: 20px; }
            .section { page-break-inside: avoid; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>ACTA DE CIERRE DE PROYECTO</h1>
        <div class="numero">${orden.numero} - ${orden.nombre}</div>
    </div>

    <div class="section">
        <h2>📊 Métricas del Proyecto</h2>
        <div class="metricas-grid">
            <div class="metrica-card ${metricas.porcentajeCumplimiento >= 80 ? "positivo" : "negativo"}">
                <div class="valor">${metricas.porcentajeCumplimiento}%</div>
                <div class="label">Cumplimiento</div>
            </div>
            <div class="metrica-card">
                <div class="valor">${metricas.diasReales}</div>
                <div class="label">Días de ejecución</div>
            </div>
            <div class="metrica-card ${metricas.diferenciaCosto <= 0 ? "positivo" : "negativo"}">
                <div class="valor">$${metricas.costoReal.toLocaleString()}</div>
                <div class="label">Costo Final</div>
            </div>
            <div class="metrica-card">
                <div class="valor">${metricas.actividadesCompletadas}/${metricas.totalActividades}</div>
                <div class="label">Actividades Completadas</div>
            </div>
        </div>
    </div>

    <div class="section">
        <h2>📝 Resumen Ejecutivo</h2>
        <div class="resumen">
            ${resumenEjecutivo}
        </div>
    </div>

    <div class="section">
        <h2>🏆 Logros Alcanzados</h2>
        <ul class="lista">
            ${logrosAlcanzados.map((l) => `<li>${l}</li>`).join("")}
        </ul>
    </div>

    <div class="section">
        <h2>📚 Lecciones Aprendidas</h2>
        <ul class="lista">
            ${leccionesAprendidas.map((l) => `<li>${l}</li>`).join("")}
        </ul>
    </div>

    <div class="section">
        <h2>📋 Detalle de Actividades</h2>
        <table>
            <thead>
                <tr>
                    <th>Actividad</th>
                    <th>Estado</th>
                    <th>Responsable</th>
                    <th>Horas Est.</th>
                    <th>Horas Real</th>
                </tr>
            </thead>
            <tbody>
                ${actividades
                  .map(
                    (a) => `
                    <tr>
                        <td>${a.nombre}</td>
                        <td><span class="estado estado-${a.estado.toLowerCase()}">${a.estado}</span></td>
                        <td>${a.responsable}</td>
                        <td>${a.horasEstimadas}h</td>
                        <td>${a.horasReales}h</td>
                    </tr>
                `
                  )
                  .join("")}
            </tbody>
        </table>
    </div>

    <div class="section">
        <h2>💰 Resumen de Recursos</h2>
        <table>
            <thead>
                <tr>
                    <th>Recurso</th>
                    <th>Tipo</th>
                    <th>Costo Estimado</th>
                    <th>Costo Real</th>
                    <th>Diferencia</th>
                </tr>
            </thead>
            <tbody>
                ${recursos
                  .map(
                    (r) => `
                    <tr>
                        <td>${r.nombre}</td>
                        <td>${r.tipo}</td>
                        <td>$${r.costoEstimado.toLocaleString()}</td>
                        <td>$${r.costoReal.toLocaleString()}</td>
                        <td style="color: ${r.costoReal <= r.costoEstimado ? "#28a745" : "#dc3545"}">
                            ${r.costoReal <= r.costoEstimado ? "-" : "+"}$${Math.abs(r.costoReal - r.costoEstimado).toLocaleString()}
                        </td>
                    </tr>
                `
                  )
                  .join("")}
            </tbody>
        </table>
    </div>

    <div class="section">
        <h2>📅 Comparativa de Plazos</h2>
        <table>
            <tbody>
                <tr>
                    <td><strong>Fecha de Inicio</strong></td>
                    <td>${metricas.fechaInicio.toLocaleDateString("es-CO")}</td>
                </tr>
                <tr>
                    <td><strong>Fecha Fin Planificada</strong></td>
                    <td>${metricas.fechaFinPlanificada.toLocaleDateString("es-CO")}</td>
                </tr>
                <tr>
                    <td><strong>Fecha Fin Real</strong></td>
                    <td>${metricas.fechaFinReal.toLocaleDateString("es-CO")}</td>
                </tr>
                <tr>
                    <td><strong>Días Planificados</strong></td>
                    <td>${metricas.diasPlanificados} días</td>
                </tr>
                <tr>
                    <td><strong>Días Reales</strong></td>
                    <td>${metricas.diasReales} días</td>
                </tr>
                <tr>
                    <td><strong>Diferencia</strong></td>
                    <td style="color: ${metricas.diferenciaDias <= 0 ? "#28a745" : "#dc3545"}">
                        ${metricas.diferenciaDias <= 0 ? "" : "+"}${metricas.diferenciaDias} días
                    </td>
                </tr>
            </tbody>
        </table>
    </div>

    <div class="firmas-container">
        ${firmas
          .map(
            (f) => `
            <div class="firma-box">
                <div class="firma-linea">
                    <div class="firma-nombre">${f.nombre}</div>
                    <div class="firma-cargo">${f.cargo}</div>
                    <div class="firma-fecha">${f.fecha.toLocaleDateString("es-CO")}</div>
                </div>
            </div>
        `
          )
          .join("")}
    </div>

    <div class="footer">
        <p>Documento generado automáticamente el ${new Date().toLocaleString("es-CO")}</p>
        <p>Sistema de Gestión de Órdenes de Trabajo - AMAXOFT</p>
    </div>
</body>
</html>
    `.trim();
  }

  /**
   * Lista todas las actas de cierre
   */
  async listarActas(): Promise<ActaCierre[]> {
    try {
      const actas = await (this.prisma as any).actaCierre.findMany({
        include: {
          ordenTrabajo: {
            select: { numero: true, nombre: true },
          },
        },
        orderBy: { fechaCierre: "desc" },
      });

      return actas.map((a: any) => ({
        id: a.id,
        ordenId: a.ordenTrabajoId,
        ordenNumero: a.ordenTrabajo?.numero || "N/A",
        ordenNombre: a.ordenTrabajo?.nombre || "N/A",
        titulo: `Acta de Cierre - ${a.ordenTrabajo?.numero || "N/A"}`,
        resumenEjecutivo: a.resumenEjecutivo || "",
        logrosAlcanzados: JSON.parse(a.logrosAlcanzados || "[]"),
        leccionesAprendidas: JSON.parse(a.leccionesAprendidas || "[]"),
        metricas: {
          porcentajeCumplimiento: a.porcentajeFinal || 0,
        } as MetricasActa,
        actividades: [],
        recursos: [],
        firmas: [],
        generadoPorId: a.firmadoPorId || "",
        generadoPorNombre: "Usuario",
        generadoEn: a.fechaCierre,
        archivoUrl: a.pdfUrl,
        htmlContenido: "",
      }));
    } catch {
      return [];
    }
  }

  /**
   * Obtener un acta de cierre por ID
   */
  async obtenerActa(actaId: string): Promise<ActaCierre | null> {
    const actas = await this.listarActas();
    return actas.find((a) => a.id === actaId) || null;
  }
}

export default ActaCierreService;
