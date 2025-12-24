/**
 * Módulo de Órdenes de Trabajo
 *
 * Sistema de gestión de órdenes de trabajo para empresas.
 * Permite convertir cualquier actividad empresarial en un proyecto
 * con tareas, recursos y seguimiento de progreso.
 */

// Tipos
export * from "./types";

// Repository
export { OrdenRepository } from "./repository/orden.repository";
export { ActividadRepository } from "./repository/actividad.repository";

// Services
export { OrdenService } from "./services/orden.service";
export { ProgresoService } from "./services/progreso.service";
export { AlertasService } from "./services/alertas.service";
export { ConsecutivoService } from "./services/consecutivo.service";

// Hooks
export { useOrdenes } from "./hooks/useOrdenes";
export { useActividades } from "./hooks/useActividades";
export { useKanban } from "./hooks/useKanban";

// Components
export { OrdenList } from "./components/OrdenList";
export { OrdenCard } from "./components/OrdenCard";
// TODO: Implementar OrdenDetail y OrdenForm
// export { OrdenDetail } from "./components/OrdenDetail";
// export { OrdenForm } from "./components/OrdenForm";
export { ActividadList } from "./components/ActividadList";
export { KanbanBoard } from "./components/KanbanBoard";
export { TablaActividades } from "./components/TablaActividades";
export { ProgresoChart } from "./components/ProgresoChart";
