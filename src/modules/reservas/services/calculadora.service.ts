/**
 * Service para Calculadora de Platos
 *
 * Diseño y costeo dinámico de platos para eventos
 */

import type {
  CalcularPlatoDTO,
  CalculoPlatoResponse,
  TipoMargen,
  TipoComponentePlato,
  PlatoCalculado,
  MenuEvento,
  ProductoEvento,
  ProductosEventoPorTipo,
  CreateProductoEventoDTO,
  UpdateProductoEventoDTO,
  CreateMenuEventoDTO,
  UpdateMenuEventoDTO,
} from "../types";

// ============================================
// TIPOS INTERNOS PARA PRISMA DEL TENANT
// ============================================

type TenantPrismaClient = {
  platoCalculado: {
    create: (args: unknown) => Promise<PlatoCalculado>;
    findUnique: (args: unknown) => Promise<PlatoCalculado | null>;
    update: (args: unknown) => Promise<PlatoCalculado>;
  };
  componentePlato: {
    createMany: (args: unknown) => Promise<{ count: number }>;
  };
  menuEvento: {
    create: (args: unknown) => Promise<MenuEvento>;
    findUnique: (args: unknown) => Promise<MenuEvento | null>;
    findMany: (args: unknown) => Promise<MenuEvento[]>;
    update: (args: unknown) => Promise<MenuEvento>;
  };
  productoEvento: {
    create: (args: unknown) => Promise<ProductoEvento>;
    findUnique: (args: unknown) => Promise<ProductoEvento | null>;
    findMany: (args: unknown) => Promise<ProductoEvento[]>;
    update: (args: unknown) => Promise<ProductoEvento>;
    delete: (args: unknown) => Promise<ProductoEvento>;
  };
  $transaction: <T>(fn: (tx: TenantPrismaClient) => Promise<T>) => Promise<T>;
};

// ============================================
// CALCULADORA SERVICE
// ============================================

export class CalculadoraService {
  constructor(private prisma: TenantPrismaClient) {}

  /**
   * Calcular precio de un plato (sin guardar)
   */
  calcularPlato(data: CalcularPlatoDTO): CalculoPlatoResponse {
    const componentesConCosto = data.componentes.map((comp) => ({
      tipoComponente: comp.tipoComponente,
      nombreProducto: comp.nombreProducto,
      costoUnitario: comp.costoUnitario,
      cantidad: comp.cantidad,
      costoTotal: comp.costoUnitario * comp.cantidad,
    }));

    // Calcular costos por tipo de componente
    const costosDesglose = {
      entrada: 0,
      platoFuerte: 0,
      ensalada: 0,
      bebida: 0,
      postre: 0,
    };

    componentesConCosto.forEach((comp) => {
      switch (comp.tipoComponente) {
        case "ENTRADA":
          costosDesglose.entrada += comp.costoTotal;
          break;
        case "PLATO_FUERTE":
          costosDesglose.platoFuerte += comp.costoTotal;
          break;
        case "ENSALADA":
          costosDesglose.ensalada += comp.costoTotal;
          break;
        case "BEBIDA":
          costosDesglose.bebida += comp.costoTotal;
          break;
        case "POSTRE":
          costosDesglose.postre += comp.costoTotal;
          break;
      }
    });

    // Costo total del plato
    const costoTotalPlato = componentesConCosto.reduce(
      (sum, comp) => sum + comp.costoTotal,
      0
    );

    // Calcular margen
    let margenCalculado: number;
    let precioVentaSugerido: number;

    if (data.tipoMargen === "PORCENTAJE") {
      margenCalculado = costoTotalPlato * (data.valorMargen / 100);
      precioVentaSugerido = costoTotalPlato + margenCalculado;
    } else {
      // VALOR_FIJO
      margenCalculado = data.valorMargen;
      precioVentaSugerido = costoTotalPlato + margenCalculado;
    }

    return {
      nombrePlato: data.nombrePlato,
      descripcion: data.descripcion,
      componentes: componentesConCosto,
      costosDesglose,
      costoTotalPlato,
      tipoMargen: data.tipoMargen,
      valorMargen: data.valorMargen,
      margenCalculado,
      precioVentaSugerido: Math.round(precioVentaSugerido * 100) / 100,
    };
  }

  /**
   * Calcular y guardar un plato (para una reserva o independiente)
   */
  async calcularYGuardarPlato(data: CalcularPlatoDTO): Promise<PlatoCalculado> {
    const calculo = this.calcularPlato(data);

    return this.prisma.$transaction(async (tx) => {
      // Crear el plato calculado
      const plato = (await tx.platoCalculado.create({
        data: {
          reservaId: data.reservaId,
          nombrePlato: calculo.nombrePlato,
          descripcion: calculo.descripcion,
          costoTotal: calculo.costoTotalPlato,
          tipoMargen: calculo.tipoMargen,
          valorMargen: calculo.valorMargen,
          precioVentaSugerido: calculo.precioVentaSugerido,
          guardadoEnMenu: false,
        },
      } as unknown)) as PlatoCalculado;

      // Crear los componentes
      await tx.componentePlato.createMany({
        data: calculo.componentes.map((comp) => ({
          platoCalculadoId: plato.id,
          tipoComponente: comp.tipoComponente,
          productoId: null,
          nombreProducto: comp.nombreProducto,
          costoUnitario: comp.costoUnitario,
          cantidad: comp.cantidad,
          costoTotal: comp.costoTotal,
        })),
      } as unknown);

      return plato;
    });
  }

  /**
   * Guardar un plato calculado en el menú de eventos
   */
  async guardarPlatoEnMenu(
    platoCalculadoId: string,
    nombre: string,
    descripcion?: string
  ): Promise<MenuEvento> {
    const plato = (await this.prisma.platoCalculado.findUnique({
      where: { id: platoCalculadoId },
      include: { componentes: true },
    } as unknown)) as (PlatoCalculado & { componentes: unknown[] }) | null;

    if (!plato) {
      throw new Error("Plato calculado no encontrado");
    }

    // Crear el menú de eventos
    const menuEvento = (await this.prisma.menuEvento.create({
      data: {
        nombre,
        descripcion,
        componentesJson: JSON.stringify(plato.componentes),
        costoBase: plato.costoTotal,
        margenAplicado: plato.valorMargen,
        precioVentaSugerido: plato.precioVentaSugerido,
        activo: true,
      },
    } as unknown)) as MenuEvento;

    // Marcar el plato como guardado en menú
    await this.prisma.platoCalculado.update({
      where: { id: platoCalculadoId },
      data: {
        guardadoEnMenu: true,
        menuEventoId: menuEvento.id,
      },
    } as unknown);

    return menuEvento;
  }

  /**
   * Obtener un plato calculado
   */
  async obtenerPlatoCalculado(id: string): Promise<PlatoCalculado | null> {
    return this.prisma.platoCalculado.findUnique({
      where: { id },
      include: { componentes: true },
    } as unknown) as Promise<PlatoCalculado | null>;
  }
}

// ============================================
// PRODUCTO EVENTO SERVICE
// ============================================

export class ProductoEventoService {
  constructor(private prisma: TenantPrismaClient) {}

  /**
   * Crear un producto para eventos
   */
  async crearProducto(data: CreateProductoEventoDTO): Promise<ProductoEvento> {
    return this.prisma.productoEvento.create({
      data: {
        nombre: data.nombre,
        descripcion: data.descripcion,
        tipoComponente: data.tipoComponente,
        costoUnitario: data.costoUnitario,
        unidad: data.unidad || "unidad",
        activo: true,
      },
    } as unknown) as Promise<ProductoEvento>;
  }

  /**
   * Obtener un producto por ID
   */
  async obtenerProducto(id: string): Promise<ProductoEvento | null> {
    return this.prisma.productoEvento.findUnique({
      where: { id },
    } as unknown) as Promise<ProductoEvento | null>;
  }

  /**
   * Listar productos por tipo de componente
   */
  async listarProductosPorTipo(
    tipoComponente?: TipoComponentePlato,
    soloActivos = true
  ): Promise<ProductoEvento[]> {
    const where: Record<string, unknown> = {};
    if (soloActivos) where.activo = true;
    if (tipoComponente) where.tipoComponente = tipoComponente;

    return this.prisma.productoEvento.findMany({
      where,
      orderBy: { nombre: "asc" },
    } as unknown) as Promise<ProductoEvento[]>;
  }

  /**
   * Obtener todos los productos agrupados por tipo
   */
  async obtenerProductosAgrupados(soloActivos = true): Promise<ProductosEventoPorTipo> {
    const productos = await this.listarProductosPorTipo(undefined, soloActivos);

    return {
      entrada: productos.filter((p) => p.tipoComponente === "ENTRADA"),
      platoFuerte: productos.filter((p) => p.tipoComponente === "PLATO_FUERTE"),
      ensalada: productos.filter((p) => p.tipoComponente === "ENSALADA"),
      bebida: productos.filter((p) => p.tipoComponente === "BEBIDA"),
      postre: productos.filter((p) => p.tipoComponente === "POSTRE"),
    };
  }

  /**
   * Actualizar un producto
   */
  async actualizarProducto(
    id: string,
    data: UpdateProductoEventoDTO
  ): Promise<ProductoEvento> {
    const producto = await this.prisma.productoEvento.findUnique({
      where: { id },
    } as unknown);

    if (!producto) {
      throw new Error("Producto no encontrado");
    }

    return this.prisma.productoEvento.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    } as unknown) as Promise<ProductoEvento>;
  }

  /**
   * Eliminar un producto
   */
  async eliminarProducto(id: string): Promise<ProductoEvento> {
    return this.prisma.productoEvento.delete({
      where: { id },
    } as unknown) as Promise<ProductoEvento>;
  }

  /**
   * Desactivar un producto
   */
  async desactivarProducto(id: string): Promise<ProductoEvento> {
    return this.actualizarProducto(id, { activo: false });
  }
}

// ============================================
// MENU EVENTO SERVICE
// ============================================

export class MenuEventoService {
  constructor(private prisma: TenantPrismaClient) {}

  /**
   * Crear un menú de eventos manualmente
   */
  async crearMenu(data: CreateMenuEventoDTO): Promise<MenuEvento> {
    return this.prisma.menuEvento.create({
      data: {
        nombre: data.nombre,
        descripcion: data.descripcion,
        componentesJson: data.componentesJson,
        costoBase: data.costoBase,
        margenAplicado: data.margenAplicado,
        precioVentaSugerido: data.precioVentaSugerido,
        activo: true,
      },
    } as unknown) as Promise<MenuEvento>;
  }

  /**
   * Obtener un menú por ID
   */
  async obtenerMenu(id: string): Promise<MenuEvento | null> {
    return this.prisma.menuEvento.findUnique({
      where: { id },
    } as unknown) as Promise<MenuEvento | null>;
  }

  /**
   * Listar menús activos
   */
  async listarMenus(soloActivos = true): Promise<MenuEvento[]> {
    const where = soloActivos ? { activo: true } : {};
    return this.prisma.menuEvento.findMany({
      where,
      orderBy: { nombre: "asc" },
    } as unknown) as Promise<MenuEvento[]>;
  }

  /**
   * Actualizar un menú
   */
  async actualizarMenu(id: string, data: UpdateMenuEventoDTO): Promise<MenuEvento> {
    const menu = await this.prisma.menuEvento.findUnique({
      where: { id },
    } as unknown);

    if (!menu) {
      throw new Error("Menú no encontrado");
    }

    return this.prisma.menuEvento.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    } as unknown) as Promise<MenuEvento>;
  }

  /**
   * Desactivar un menú
   */
  async desactivarMenu(id: string): Promise<MenuEvento> {
    return this.actualizarMenu(id, { activo: false });
  }
}
