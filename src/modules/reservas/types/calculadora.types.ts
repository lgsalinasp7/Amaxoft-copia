/**
 * Tipos y DTOs para la Calculadora de Platos
 *
 * Sistema de diseño y costeo dinámico de platos para eventos
 */

// ============================================
// ENUMS
// ============================================

export enum TipoComponentePlato {
  ENTRADA = "ENTRADA",
  PLATO_FUERTE = "PLATO_FUERTE",
  ENSALADA = "ENSALADA",
  BEBIDA = "BEBIDA",
  POSTRE = "POSTRE",
}

export enum TipoMargen {
  PORCENTAJE = "PORCENTAJE",
  VALOR_FIJO = "VALOR_FIJO",
}

// ============================================
// INTERFACES
// ============================================

export interface ProductoEvento {
  id: string;
  nombre: string;
  descripcion?: string;
  tipoComponente: TipoComponentePlato;
  costoUnitario: number;
  unidad: string;
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ComponentePlato {
  id: string;
  platoCalculadoId: string;
  tipoComponente: TipoComponentePlato;
  productoId?: string;
  nombreProducto: string;
  costoUnitario: number;
  cantidad: number;
  costoTotal: number;
  createdAt: Date;
}

export interface PlatoCalculado {
  id: string;
  reservaId?: string;
  nombrePlato: string;
  descripcion?: string;
  costoTotal: number;
  tipoMargen: TipoMargen;
  valorMargen: number;
  precioVentaSugerido: number;
  guardadoEnMenu: boolean;
  menuEventoId?: string;
  componentes?: ComponentePlato[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuEvento {
  id: string;
  nombre: string;
  descripcion?: string;
  componentesJson: string;
  costoBase: number;
  margenAplicado: number;
  precioVentaSugerido: number;
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// DTOs - CALCULADORA
// ============================================

export interface ComponenteCalculadoraInput {
  tipoComponente: TipoComponentePlato;
  productoId?: string;
  nombreProducto: string;
  costoUnitario: number;
  cantidad: number;
}

export interface CalcularPlatoDTO {
  nombrePlato: string;
  descripcion?: string;
  componentes: ComponenteCalculadoraInput[];
  tipoMargen: TipoMargen;
  valorMargen: number;
  reservaId?: string;
}

export interface GuardarPlatoMenuDTO {
  platoCalculadoId: string;
  nombre: string;
  descripcion?: string;
}

export interface CreateProductoEventoDTO {
  nombre: string;
  descripcion?: string;
  tipoComponente: TipoComponentePlato;
  costoUnitario: number;
  unidad?: string;
}

export interface UpdateProductoEventoDTO {
  nombre?: string;
  descripcion?: string;
  tipoComponente?: TipoComponentePlato;
  costoUnitario?: number;
  unidad?: string;
  activo?: boolean;
}

export interface CreateMenuEventoDTO {
  nombre: string;
  descripcion?: string;
  componentesJson: string;
  costoBase: number;
  margenAplicado: number;
  precioVentaSugerido: number;
}

export interface UpdateMenuEventoDTO {
  nombre?: string;
  descripcion?: string;
  componentesJson?: string;
  costoBase?: number;
  margenAplicado?: number;
  precioVentaSugerido?: number;
  activo?: boolean;
}

// ============================================
// RESPONSE TYPES
// ============================================

export interface CalculoPlatoResponse {
  nombrePlato: string;
  descripcion?: string;
  componentes: {
    tipoComponente: TipoComponentePlato;
    nombreProducto: string;
    costoUnitario: number;
    cantidad: number;
    costoTotal: number;
  }[];
  costosDesglose: {
    entrada: number;
    platoFuerte: number;
    ensalada: number;
    bebida: number;
    postre: number;
  };
  costoTotalPlato: number;
  tipoMargen: TipoMargen;
  valorMargen: number;
  margenCalculado: number;
  precioVentaSugerido: number;
}

export interface ProductosEventoPorTipo {
  entrada: ProductoEvento[];
  platoFuerte: ProductoEvento[];
  ensalada: ProductoEvento[];
  bebida: ProductoEvento[];
  postre: ProductoEvento[];
}

export interface MenuEventoConDetalles extends MenuEvento {
  componentes: {
    tipoComponente: TipoComponentePlato;
    nombre: string;
    cantidad: number;
  }[];
}
