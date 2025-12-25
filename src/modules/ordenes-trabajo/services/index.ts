/**
 * Barrel export para servicios de órdenes de trabajo
 */

// Servicios principales
export { OrdenService, default as OrdenServiceDefault } from "./orden.service";
export { ConsecutivoService, default as ConsecutivoServiceDefault } from "./consecutivo.service";
export { ProgresoService, default as ProgresoServiceDefault } from "./progreso.service";
export { AlertasService, default as AlertasServiceDefault } from "./alertas.service";

// Servicios de recursos
export { RecursosService } from "./recursos.service";
export { HorasService } from "./horas.service";

// Servicios adicionales
export { PlantillasService } from "./plantillas.service";
export { ActaCierreService } from "./acta-cierre.service";

// Servicios de reportes (modularizados)
export {
  ReportesService,
  ProgresoReportService,
  CargaTrabajoReportService,
  CostosReportService,
  AtrasadasReportService,
  TiempoEstimadoReportService,
  COLORES_ESTADO,
} from "./reportes";

// Types
export type { Alerta } from "./alertas.service";
export type { RegistroHoras, ResumenHorasUsuario, ResumenHorasOrden } from "./horas.service";
export type { Plantilla, PlantillaActividad, CrearPlantillaDTO } from "./plantillas.service";
export type { ActaCierre, DatosActaCierre } from "./acta-cierre.service";

// Types de reportes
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
} from "./reportes";
