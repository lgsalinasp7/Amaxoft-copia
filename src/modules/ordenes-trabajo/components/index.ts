/**
 * Barrel export para componentes de órdenes de trabajo
 */

// Componentes de Orden
export { OrdenList } from "./OrdenList";
export { OrdenCard } from "./OrdenCard";

// Componentes de Actividad
export { ActividadList } from "./ActividadList";
export { TablaActividades } from "./TablaActividades";

// Visualización
export { ProgresoChart, ProgresoBarras, ResumenEstadisticas } from "./ProgresoChart";
export { KanbanBoard } from "./KanbanBoard";

// Alertas
export { AlertasPanel } from "./AlertasPanel";

// Placeholder exports - a implementar después
export const OrdenDetail = () => null;
export const OrdenForm = () => null;
