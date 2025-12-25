/**
 * Barrel export para servicios de reportes
 */

// Tipos
export type {
  ReporteProgresoGeneral,
  TendenciaItem,
  MetricasProgreso,
  RecursoHumano,
  AlertaSobrecarga,
  ReporteCargaTrabajo,
  DesglosePorCategoria,
  DesglosePorActividad,
  ReporteCostosOrden,
  DistribucionCategoria,
  ReporteCostosGeneral,
  OrdenAtrasada,
  ReporteAtrasadas,
  OrdenTiempoEstimado,
  ReporteTiempoVsEstimado,
} from "./types";

export { COLORES_ESTADO } from "./types";

// Servicios
export { ProgresoReportService, default as ProgresoReportServiceDefault } from "./progreso.service";
export {
  CargaTrabajoReportService,
  default as CargaTrabajoReportServiceDefault,
} from "./carga.service";
export { CostosReportService, default as CostosReportServiceDefault } from "./costos.service";
export {
  AtrasadasReportService,
  default as AtrasadasReportServiceDefault,
} from "./atrasadas.service";
export {
  TiempoEstimadoReportService,
  default as TiempoEstimadoReportServiceDefault,
} from "./tiempo-estimado.service";

// Clase unificada para compatibilidad con código existente
import type { PrismaClient } from "@prisma/client";
import { ProgresoReportService } from "./progreso.service";
import { CargaTrabajoReportService } from "./carga.service";
import { CostosReportService } from "./costos.service";
import { AtrasadasReportService } from "./atrasadas.service";
import { TiempoEstimadoReportService } from "./tiempo-estimado.service";

/**
 * Servicio unificado de reportes (wrapper para compatibilidad)
 * Delega a los servicios especializados
 */
export class ReportesService {
  private progresoService: ProgresoReportService;
  private cargaService: CargaTrabajoReportService;
  private costosService: CostosReportService;
  private atrasadasService: AtrasadasReportService;
  private tiempoService: TiempoEstimadoReportService;

  constructor(prismaClient: PrismaClient) {
    this.progresoService = new ProgresoReportService(prismaClient);
    this.cargaService = new CargaTrabajoReportService(prismaClient);
    this.costosService = new CostosReportService(prismaClient);
    this.atrasadasService = new AtrasadasReportService(prismaClient);
    this.tiempoService = new TiempoEstimadoReportService(prismaClient);
  }

  async generarReporteProgreso() {
    return this.progresoService.generarReporte();
  }

  async generarReporteCargaTrabajo() {
    return this.cargaService.generarReporte();
  }

  async generarReporteCostos(ordenId: string) {
    return this.costosService.generarReporteCostos(ordenId);
  }

  async generarReporteCostosGeneral() {
    return this.costosService.generarReporteCostosGeneral();
  }

  async generarReporteAtrasadas() {
    return this.atrasadasService.generarReporte();
  }

  async generarReporteTiempoVsEstimado() {
    return this.tiempoService.generarReporte();
  }
}

export default ReportesService;

