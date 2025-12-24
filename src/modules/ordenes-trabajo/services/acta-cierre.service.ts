/**
 * Servicio de generación de Actas de Cierre
 *
 * NOTA: Este servicio es un STUB mientras se implementa el tenant schema completo.
 * Los métodos retornan datos mock por ahora.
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
    costoTotal: number;
    cumplimiento: number;
  };
}

export class ActaCierreService {
  private db: unknown;

  constructor(prisma: TenantPrismaClient) {
    this.db = prisma;
  }

  /**
   * Genera un acta de cierre para una orden completada
   * STUB: Retorna datos mock por ahora
   */
  async generarActa(
    ordenId: string,
    generadoPorId: string,
    contenidoPersonalizado?: string
  ): Promise<ActaCierre> {
    // TODO: Implementar cuando el tenant schema esté generado
    return {
      id: `acta-${Date.now()}`,
      ordenId,
      ordenNombre: "Orden de ejemplo",
      ordenNumero: "OT-000001",
      titulo: `Acta de Cierre - OT-000001`,
      contenido: contenidoPersonalizado || "Contenido del acta...",
      generadoPorId,
      generadoPorNombre: "Usuario",
      generadoEn: new Date(),
    };
  }

  /**
   * Obtiene un acta de cierre por ID
   */
  async obtenerActa(actaId: string): Promise<ActaCierre | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return null;
  }

  /**
   * Lista todas las actas de cierre
   */
  async listarActas(): Promise<ActaCierre[]> {
    // TODO: Implementar cuando el tenant schema esté generado
    return [];
  }

  /**
   * Obtiene los datos necesarios para generar el acta
   */
  async obtenerDatosParaActa(ordenId: string): Promise<DatosActaCierre | null> {
    // TODO: Implementar cuando el tenant schema esté generado
    return {
      orden: {
        numero: "OT-000001",
        nombre: "Orden de ejemplo",
        fechaInicio: new Date(),
        fechaFin: new Date(),
        presupuesto: 0,
        costoReal: 0,
      },
      actividades: [],
      recursos: [],
      resumen: {
        totalActividades: 0,
        actividadesCompletadas: 0,
        horasTotales: 0,
        costoTotal: 0,
        cumplimiento: 100,
      },
    };
  }
}

export default ActaCierreService;
