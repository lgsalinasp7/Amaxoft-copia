/**
 * Servicio de generación de Actas de Cierre
 */

import type { TenantPrismaClient } from "@/infrastructure/database";

export interface ActaCierre {
  id: string;
  ordenId: string;
  ordenNombre: string;
  ordenNumero: string;
  titulo: string;
  contenido: string;
  generadoPorId: string;
  generadoPorNombre: string;
  generadoEn: Date;
  archivoUrl?: string;
}

export interface DatosActaCierre {
  orden: {
    numero: string;
    nombre: string;
    descripcion?: string;
    fechaInicio: Date;
    fechaFin: Date;
    presupuesto: number;
    costoReal: number;
  };
  actividades: {
    nombre: string;
    estado: string;
    fechaCompletada?: Date;
    horasTrabajadas: number;
  }[];
  recursos: {
    nombre: string;
    tipo: "HUMANO" | "MATERIAL";
    cantidad: number;
    costo: number;
  }[];
  resumen: {
    totalActividades: number;
    actividadesCompletadas: number;
    horasTotales: number;
    costoRecursosHumanos: number;
    costoRecursosMateriales: number;
    costoTotal: number;
    diferenciaPrespuesto: number;
    duracionDias: number;
  };
}

export class ActaCierreService {
  constructor(private prisma: TenantPrismaClient) {}

  /**
   * Genera un acta de cierre para una orden
   */
  async generar(
    ordenId: string,
    titulo: string,
    generadoPorId: string
  ): Promise<ActaCierre> {
    // Verificar que la orden exista y esté completada o en proceso de cierre
    const orden = await this.prisma.ordenTrabajo.findUnique({
      where: { id: ordenId },
      include: {
        owner: { select: { name: true } },
      },
    });

    if (!orden) {
      throw new Error("Orden no encontrada");
    }

    // Obtener datos completos para el acta
    const datosActa = await this.obtenerDatosActa(ordenId);

    // Generar contenido del acta en formato Markdown
    const contenido = this.generarContenidoMarkdown(datosActa, titulo);

    // Crear el registro del acta
    const acta = await this.prisma.actaCierre.create({
      data: {
        ordenId,
        title: titulo,
        content: contenido,
        generatedBy: generadoPorId,
      },
      include: {
        orden: {
          select: {
            name: true,
            consecutiveNumber: true,
          },
        },
      },
    });

    // Obtener nombre del generador
    const generador = await this.prisma.usuarioTenant.findUnique({
      where: { id: generadoPorId },
      select: { name: true },
    });

    return {
      id: acta.id,
      ordenId: acta.ordenId,
      ordenNombre: acta.orden.name,
      ordenNumero: acta.orden.consecutiveNumber,
      titulo: acta.title,
      contenido: acta.content,
      generadoPorId: acta.generatedBy,
      generadoPorNombre: generador?.name ?? "Desconocido",
      generadoEn: acta.generatedAt,
      archivoUrl: acta.fileUrl ?? undefined,
    };
  }

  /**
   * Obtiene el acta de cierre de una orden
   */
  async obtener(ordenId: string): Promise<ActaCierre | null> {
    const acta = await this.prisma.actaCierre.findUnique({
      where: { ordenId },
      include: {
        orden: {
          select: {
            name: true,
            consecutiveNumber: true,
          },
        },
      },
    });

    if (!acta) return null;

    const generador = await this.prisma.usuarioTenant.findUnique({
      where: { id: acta.generatedBy },
      select: { name: true },
    });

    return {
      id: acta.id,
      ordenId: acta.ordenId,
      ordenNombre: acta.orden.name,
      ordenNumero: acta.orden.consecutiveNumber,
      titulo: acta.title,
      contenido: acta.content,
      generadoPorId: acta.generatedBy,
      generadoPorNombre: generador?.name ?? "Desconocido",
      generadoEn: acta.generatedAt,
      archivoUrl: acta.fileUrl ?? undefined,
    };
  }

  /**
   * Actualiza el contenido de un acta
   */
  async actualizar(
    ordenId: string,
    data: { titulo?: string; contenido?: string }
  ): Promise<ActaCierre> {
    const acta = await this.prisma.actaCierre.update({
      where: { ordenId },
      data: {
        title: data.titulo,
        content: data.contenido,
      },
      include: {
        orden: {
          select: {
            name: true,
            consecutiveNumber: true,
          },
        },
      },
    });

    const generador = await this.prisma.usuarioTenant.findUnique({
      where: { id: acta.generatedBy },
      select: { name: true },
    });

    return {
      id: acta.id,
      ordenId: acta.ordenId,
      ordenNombre: acta.orden.name,
      ordenNumero: acta.orden.consecutiveNumber,
      titulo: acta.title,
      contenido: acta.content,
      generadoPorId: acta.generatedBy,
      generadoPorNombre: generador?.name ?? "Desconocido",
      generadoEn: acta.generatedAt,
      archivoUrl: acta.fileUrl ?? undefined,
    };
  }

  /**
   * Guarda la URL del archivo PDF generado
   */
  async guardarArchivo(ordenId: string, archivoUrl: string): Promise<void> {
    await this.prisma.actaCierre.update({
      where: { ordenId },
      data: { fileUrl: archivoUrl },
    });
  }

  /**
   * Obtiene todos los datos necesarios para generar el acta
   */
  async obtenerDatosActa(ordenId: string): Promise<DatosActaCierre> {
    const orden = await this.prisma.ordenTrabajo.findUnique({
      where: { id: ordenId },
      include: {
        actividades: {
          include: {
            registrosHoras: true,
          },
        },
        recursosAsignados: {
          include: {
            recursoHumano: {
              include: { usuario: { select: { name: true } } },
            },
            recursoMaterial: true,
          },
        },
      },
    });

    if (!orden) {
      throw new Error("Orden no encontrada");
    }

    // Mapear actividades
    const actividades = orden.actividades.map((a) => {
      const horasTrabajadas = a.registrosHoras.reduce(
        (sum, r) => sum + Number(r.hoursLogged),
        0
      );
      return {
        nombre: a.name,
        estado: a.status,
        fechaCompletada:
          a.status === "COMPLETADA" ? a.updatedAt : undefined,
        horasTrabajadas,
      };
    });

    // Mapear recursos
    const recursos = orden.recursosAsignados.map((r) => ({
      nombre:
        r.recursoHumano?.usuario.name ?? r.recursoMaterial?.name ?? "Desconocido",
      tipo: (r.recursoHumanoId ? "HUMANO" : "MATERIAL") as "HUMANO" | "MATERIAL",
      cantidad: Number(r.quantity),
      costo: Number(r.cost),
    }));

    // Calcular resumen
    const totalActividades = actividades.length;
    const actividadesCompletadas = actividades.filter(
      (a) => a.estado === "COMPLETADA"
    ).length;
    const horasTotales = actividades.reduce(
      (sum, a) => sum + a.horasTrabajadas,
      0
    );
    const costoRecursosHumanos = recursos
      .filter((r) => r.tipo === "HUMANO")
      .reduce((sum, r) => sum + r.costo, 0);
    const costoRecursosMateriales = recursos
      .filter((r) => r.tipo === "MATERIAL")
      .reduce((sum, r) => sum + r.costo, 0);
    const costoTotal = costoRecursosHumanos + costoRecursosMateriales;
    const presupuesto = Number(orden.budget);

    // Calcular duración en días
    const fechaInicio = orden.startDate;
    const fechaFin = orden.endDate ?? new Date();
    const duracionDias = Math.ceil(
      (fechaFin.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      orden: {
        numero: orden.consecutiveNumber,
        nombre: orden.name,
        descripcion: orden.description ?? undefined,
        fechaInicio,
        fechaFin,
        presupuesto,
        costoReal: costoTotal,
      },
      actividades,
      recursos,
      resumen: {
        totalActividades,
        actividadesCompletadas,
        horasTotales,
        costoRecursosHumanos,
        costoRecursosMateriales,
        costoTotal,
        diferenciaPrespuesto: presupuesto - costoTotal,
        duracionDias,
      },
    };
  }

  /**
   * Genera el contenido del acta en formato Markdown
   */
  private generarContenidoMarkdown(
    datos: DatosActaCierre,
    titulo: string
  ): string {
    const formatearFecha = (fecha: Date) =>
      fecha.toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

    const formatearMoneda = (valor: number) =>
      new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        minimumFractionDigits: 0,
      }).format(valor);

    const contenido = `# ${titulo}

## Información General

| Campo | Valor |
|-------|-------|
| **Número de Orden** | ${datos.orden.numero} |
| **Nombre** | ${datos.orden.nombre} |
| **Fecha de Inicio** | ${formatearFecha(datos.orden.fechaInicio)} |
| **Fecha de Fin** | ${formatearFecha(datos.orden.fechaFin)} |
| **Duración** | ${datos.resumen.duracionDias} días |

${datos.orden.descripcion ? `### Descripción\n${datos.orden.descripcion}\n` : ""}

## Resumen de Actividades

| Métrica | Valor |
|---------|-------|
| **Total de Actividades** | ${datos.resumen.totalActividades} |
| **Actividades Completadas** | ${datos.resumen.actividadesCompletadas} |
| **Porcentaje de Cumplimiento** | ${datos.resumen.totalActividades > 0 ? Math.round((datos.resumen.actividadesCompletadas / datos.resumen.totalActividades) * 100) : 0}% |
| **Horas Totales Trabajadas** | ${datos.resumen.horasTotales} horas |

### Detalle de Actividades

| Actividad | Estado | Horas Trabajadas |
|-----------|--------|------------------|
${datos.actividades.map((a) => `| ${a.nombre} | ${a.estado} | ${a.horasTrabajadas}h |`).join("\n")}

## Recursos Utilizados

### Recursos Humanos

| Recurso | Horas | Costo |
|---------|-------|-------|
${datos.recursos
  .filter((r) => r.tipo === "HUMANO")
  .map((r) => `| ${r.nombre} | ${r.cantidad}h | ${formatearMoneda(r.costo)} |`)
  .join("\n") || "| Sin recursos humanos registrados | - | - |"}

### Recursos Materiales

| Recurso | Cantidad | Costo |
|---------|----------|-------|
${datos.recursos
  .filter((r) => r.tipo === "MATERIAL")
  .map((r) => `| ${r.nombre} | ${r.cantidad} | ${formatearMoneda(r.costo)} |`)
  .join("\n") || "| Sin recursos materiales registrados | - | - |"}

## Resumen Financiero

| Concepto | Valor |
|----------|-------|
| **Presupuesto Asignado** | ${formatearMoneda(datos.orden.presupuesto)} |
| **Costo Recursos Humanos** | ${formatearMoneda(datos.resumen.costoRecursosHumanos)} |
| **Costo Recursos Materiales** | ${formatearMoneda(datos.resumen.costoRecursosMateriales)} |
| **Costo Total** | ${formatearMoneda(datos.resumen.costoTotal)} |
| **Diferencia** | ${formatearMoneda(datos.resumen.diferenciaPrespuesto)} ${datos.resumen.diferenciaPrespuesto >= 0 ? "✅" : "⚠️"} |

## Observaciones

_[Espacio para observaciones adicionales]_

---

**Fecha de Generación:** ${formatearFecha(new Date())}

**Firmas:**

| Responsable | Firma |
|-------------|-------|
| Líder de Proyecto | __________________ |
| Gerente/Supervisor | __________________ |
`;

    return contenido;
  }

  /**
   * Convierte el contenido Markdown a HTML básico para previsualización
   */
  convertirAHtml(markdown: string): string {
    // Convertir encabezados
    let html = markdown
      .replace(/^### (.*$)/gm, "<h3>$1</h3>")
      .replace(/^## (.*$)/gm, "<h2>$1</h2>")
      .replace(/^# (.*$)/gm, "<h1>$1</h1>");

    // Convertir negritas
    html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

    // Convertir cursivas
    html = html.replace(/_(.*?)_/g, "<em>$1</em>");

    // Convertir tablas (simplificado)
    const tableRegex = /\|(.+)\|\n\|[-|]+\|\n((?:\|.+\|\n?)+)/g;
    html = html.replace(tableRegex, (match, header, rows) => {
      const headers = header.split("|").filter(Boolean).map((h: string) => h.trim());
      const rowLines = rows.trim().split("\n");

      let table = '<table class="acta-table"><thead><tr>';
      headers.forEach((h: string) => {
        table += `<th>${h}</th>`;
      });
      table += "</tr></thead><tbody>";

      rowLines.forEach((row: string) => {
        const cells = row.split("|").filter(Boolean).map((c: string) => c.trim());
        table += "<tr>";
        cells.forEach((c: string) => {
          table += `<td>${c}</td>`;
        });
        table += "</tr>";
      });

      table += "</tbody></table>";
      return table;
    });

    // Convertir líneas horizontales
    html = html.replace(/^---$/gm, "<hr>");

    // Convertir saltos de línea
    html = html.replace(/\n\n/g, "</p><p>");
    html = `<div class="acta-cierre"><p>${html}</p></div>`;

    return html;
  }
}

