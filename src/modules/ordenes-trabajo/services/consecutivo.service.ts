/**
 * Servicio para generar números consecutivos de órdenes
 *
 * Similar al sistema de cotizaciones (COT-000001),
 * genera números únicos para órdenes de trabajo (OT-000001).
 */

import type { PrismaClient } from "@prisma/client";

interface ConsecutivoConfig {
  prefijo: string;
  longitudNumero: number;
}

export class ConsecutivoService {
  private prisma: PrismaClient;
  private config: ConsecutivoConfig;

  constructor(
    prismaClient: PrismaClient,
    config?: Partial<ConsecutivoConfig>
  ) {
    this.prisma = prismaClient;
    this.config = {
      prefijo: config?.prefijo || "OT",
      longitudNumero: config?.longitudNumero || 6,
    };
  }

  /**
   * Generar el siguiente número consecutivo
   *
   * @returns Número en formato "OT-000001"
   */
  async generarNumero(): Promise<string> {
    // Intentar obtener el siguiente número de la configuración
    try {
      const config = await (this.prisma as any).configuracion.findFirst();
      
      if (config) {
        const numero = config.siguienteNumero;
        
        // Actualizar el siguiente número
        await (this.prisma as any).configuracion.update({
          where: { id: config.id },
          data: { siguienteNumero: numero + 1 },
        });
        
        return this.formatearNumero(numero, config.prefijoOrdenes || this.config.prefijo);
      }
    } catch {
      // Si no hay tabla de configuración, usar método alternativo
    }

    // Método alternativo: obtener la última orden
    return this.generarDesdeUltima();
  }

  /**
   * Generar número a partir de la última orden
   */
  private async generarDesdeUltima(): Promise<string> {
    const ultimaOrden = await (this.prisma as any).ordenTrabajo.findFirst({
      orderBy: { numero: "desc" },
      select: { numero: true },
    });

    let siguienteNumero = 1;

    if (ultimaOrden?.numero) {
      // Parsear el número actual: "OT-000001" → 1
      const match = ultimaOrden.numero.match(/\d+$/);
      if (match) {
        siguienteNumero = parseInt(match[0], 10) + 1;
      }
    }

    return this.formatearNumero(siguienteNumero);
  }

  /**
   * Formatear número con prefijo y padding
   */
  private formatearNumero(numero: number, prefijo?: string): string {
    const pre = prefijo || this.config.prefijo;
    const numStr = numero.toString().padStart(this.config.longitudNumero, "0");
    return `${pre}-${numStr}`;
  }

  /**
   * Validar formato de número de orden
   */
  validarFormato(numero: string): boolean {
    const pattern = new RegExp(
      `^[A-Z]+-\\d{${this.config.longitudNumero}}$`
    );
    return pattern.test(numero);
  }

  /**
   * Parsear número a sus componentes
   */
  parsearNumero(numero: string): { prefijo: string; numero: number } | null {
    const match = numero.match(/^([A-Z]+)-(\d+)$/);
    if (!match) return null;

    return {
      prefijo: match[1],
      numero: parseInt(match[2], 10),
    };
  }

  /**
   * Verificar si un número ya existe
   */
  async existeNumero(numero: string): Promise<boolean> {
    const orden = await (this.prisma as any).ordenTrabajo.findUnique({
      where: { numero },
      select: { id: true },
    });
    return orden !== null;
  }
}

export default ConsecutivoService;

