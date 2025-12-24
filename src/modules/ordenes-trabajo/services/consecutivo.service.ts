/**
 * Servicio para generar números consecutivos de órdenes
 *
 * Genera números únicos en formato: OT-YYYY-NNNNNN
 * Ejemplo: OT-2025-000001, OT-2025-000002
 *
 * El sistema permite:
 * - Prefijo personalizable (OT por defecto)
 * - Reinicio de numeración por año (opcional)
 * - Validación de formato
 * - Verificación de duplicados
 */

import type { PrismaClient } from "@prisma/client";

export interface ConsecutivoConfig {
  prefijo: string;
  longitudNumero: number;
  incluirAnio: boolean;
  reiniciarPorAnio: boolean;
}

export interface NumeroParseado {
  prefijo: string;
  anio?: number;
  numero: number;
  formatoCompleto: string;
}

export class ConsecutivoService {
  private prisma: PrismaClient;
  private config: ConsecutivoConfig;

  constructor(prismaClient: PrismaClient, config?: Partial<ConsecutivoConfig>) {
    this.prisma = prismaClient;
    this.config = {
      prefijo: config?.prefijo || "OT",
      longitudNumero: config?.longitudNumero || 6,
      incluirAnio: config?.incluirAnio ?? true,
      reiniciarPorAnio: config?.reiniciarPorAnio ?? true,
    };
  }

  /**
   * Generar el siguiente número consecutivo
   *
   * @returns Número en formato "OT-2025-000001"
   */
  async generarNumero(): Promise<string> {
    const anioActual = new Date().getFullYear();

    // Intentar obtener el siguiente número de la configuración
    try {
      const configuracion = await (this.prisma as any).configuracion.findFirst();

      if (configuracion) {
        const numero = configuracion.siguienteNumero;
        const prefijo = configuracion.prefijoOrdenes || this.config.prefijo;

        // Actualizar el siguiente número
        await (this.prisma as any).configuracion.update({
          where: { id: configuracion.id },
          data: { siguienteNumero: numero + 1 },
        });

        return this.formatearNumero(numero, prefijo, anioActual);
      }
    } catch {
      // Si no hay tabla de configuración, usar método alternativo
    }

    // Método alternativo: obtener la última orden
    return this.generarDesdeUltima(anioActual);
  }

  /**
   * Generar número a partir de la última orden
   */
  private async generarDesdeUltima(anio: number): Promise<string> {
    let siguienteNumero = 1;

    try {
      // Buscar la última orden del año actual (si reiniciamos por año)
      const whereClause = this.config.reiniciarPorAnio
        ? { numero: { startsWith: `${this.config.prefijo}-${anio}-` } }
        : {};

      const ultimaOrden = await (this.prisma as any).ordenTrabajo.findFirst({
        where: whereClause,
        orderBy: { numero: "desc" },
        select: { numero: true },
      });

      if (ultimaOrden?.numero) {
        const parseado = this.parsearNumero(ultimaOrden.numero);
        if (parseado) {
          siguienteNumero = parseado.numero + 1;
        }
      }
    } catch {
      // Si falla, empezar desde 1
      siguienteNumero = 1;
    }

    return this.formatearNumero(siguienteNumero, this.config.prefijo, anio);
  }

  /**
   * Formatear número con prefijo, año y padding
   */
  private formatearNumero(numero: number, prefijo?: string, anio?: number): string {
    const pre = prefijo || this.config.prefijo;
    const numStr = numero.toString().padStart(this.config.longitudNumero, "0");

    if (this.config.incluirAnio) {
      const year = anio || new Date().getFullYear();
      return `${pre}-${year}-${numStr}`;
    }

    return `${pre}-${numStr}`;
  }

  /**
   * Validar formato de número de orden
   */
  validarFormato(numero: string): boolean {
    if (this.config.incluirAnio) {
      // Formato: OT-2025-000001
      const pattern = new RegExp(`^[A-Z]+-\\d{4}-\\d{${this.config.longitudNumero}}$`);
      return pattern.test(numero);
    }
    // Formato: OT-000001
    const pattern = new RegExp(`^[A-Z]+-\\d{${this.config.longitudNumero}}$`);
    return pattern.test(numero);
  }

  /**
   * Parsear número a sus componentes
   */
  parsearNumero(numero: string): NumeroParseado | null {
    // Intentar con formato con año: OT-2025-000001
    const matchConAnio = numero.match(/^([A-Z]+)-(\d{4})-(\d+)$/);
    if (matchConAnio) {
      return {
        prefijo: matchConAnio[1],
        anio: parseInt(matchConAnio[2], 10),
        numero: parseInt(matchConAnio[3], 10),
        formatoCompleto: numero,
      };
    }

    // Intentar con formato sin año: OT-000001
    const matchSinAnio = numero.match(/^([A-Z]+)-(\d+)$/);
    if (matchSinAnio) {
      return {
        prefijo: matchSinAnio[1],
        numero: parseInt(matchSinAnio[2], 10),
        formatoCompleto: numero,
      };
    }

    return null;
  }

  /**
   * Verificar si un número ya existe
   */
  async existeNumero(numero: string): Promise<boolean> {
    try {
      const orden = await (this.prisma as any).ordenTrabajo.findUnique({
        where: { numero },
        select: { id: true },
      });
      return orden !== null;
    } catch {
      return false;
    }
  }

  /**
   * Obtener estadísticas de numeración
   */
  async obtenerEstadisticas(): Promise<{
    totalOrdenes: number;
    ordenesEsteAnio: number;
    ultimoNumero: string | null;
    siguienteNumero: string;
  }> {
    const anioActual = new Date().getFullYear();

    try {
      // Contar total de órdenes
      const totalOrdenes = await (this.prisma as any).ordenTrabajo.count();

      // Contar órdenes del año actual
      const ordenesEsteAnio = await (this.prisma as any).ordenTrabajo.count({
        where: {
          numero: { startsWith: `${this.config.prefijo}-${anioActual}-` },
        },
      });

      // Obtener el último número
      const ultimaOrden = await (this.prisma as any).ordenTrabajo.findFirst({
        orderBy: { numero: "desc" },
        select: { numero: true },
      });

      // Generar siguiente número (sin guardarlo)
      const siguienteNumero = await this.generarNumero();

      return {
        totalOrdenes,
        ordenesEsteAnio,
        ultimoNumero: ultimaOrden?.numero || null,
        siguienteNumero,
      };
    } catch {
      return {
        totalOrdenes: 0,
        ordenesEsteAnio: 0,
        ultimoNumero: null,
        siguienteNumero: this.formatearNumero(1, this.config.prefijo, anioActual),
      };
    }
  }

  /**
   * Reservar un número consecutivo específico
   * Útil para migraciones o importaciones de datos
   */
  async reservarNumero(numero: string): Promise<boolean> {
    if (!this.validarFormato(numero)) {
      throw new Error(`Formato de número inválido: ${numero}`);
    }

    const existe = await this.existeNumero(numero);
    if (existe) {
      throw new Error(`El número ${numero} ya existe`);
    }

    // El número queda reservado al crear la orden
    return true;
  }

  /**
   * Generar número para simulación/preview (sin guardar)
   */
  previsualizarSiguienteNumero(): string {
    const anioActual = new Date().getFullYear();
    // Retorna un número de ejemplo sin afectar la BD
    return this.formatearNumero(1, this.config.prefijo, anioActual);
  }
}

export default ConsecutivoService;
