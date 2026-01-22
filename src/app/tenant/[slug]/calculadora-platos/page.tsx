"use client";

/**
 * Calculadora de Platos
 *
 * Diseño y costeo dinámico de platos para eventos
 */

import React, { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import {
  Plus,
  Trash2,
  Save,
  DollarSign,
  UtensilsCrossed,
  Salad,
  Coffee,
  Cake,
  Soup,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";

// Tipos
type TipoComponente = "ENTRADA" | "PLATO_FUERTE" | "ENSALADA" | "BEBIDA" | "POSTRE";

interface ComponentePlato {
  id: string;
  tipoComponente: TipoComponente;
  nombreProducto: string;
  costoUnitario: number;
  cantidad: number;
}

// Configuración de tipos de componentes
const tipoComponenteConfig: Record<
  TipoComponente,
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  ENTRADA: { label: "Entrada", icon: Soup, color: "bg-orange-100 text-orange-600" },
  PLATO_FUERTE: { label: "Plato Fuerte", icon: UtensilsCrossed, color: "bg-red-100 text-red-600" },
  ENSALADA: { label: "Ensalada", icon: Salad, color: "bg-green-100 text-green-600" },
  BEBIDA: { label: "Bebida", icon: Coffee, color: "bg-blue-100 text-blue-600" },
  POSTRE: { label: "Postre", icon: Cake, color: "bg-pink-100 text-pink-600" },
};

// Productos de ejemplo
const productosPorTipo: Record<TipoComponente, { id: string; nombre: string; costo: number }[]> = {
  ENTRADA: [
    { id: "e1", nombre: "Carpaccio de res", costo: 15000 },
    { id: "e2", nombre: "Bruschetta", costo: 12000 },
    { id: "e3", nombre: "Crema de champiñones", costo: 10000 },
  ],
  PLATO_FUERTE: [
    { id: "p1", nombre: "Lomo en salsa de vino", costo: 35000 },
    { id: "p2", nombre: "Salmón a la plancha", costo: 40000 },
    { id: "p3", nombre: "Pollo al limón", costo: 28000 },
  ],
  ENSALADA: [
    { id: "s1", nombre: "Ensalada César", costo: 12000 },
    { id: "s2", nombre: "Ensalada mediterránea", costo: 14000 },
    { id: "s3", nombre: "Ensalada tropical", costo: 13000 },
  ],
  BEBIDA: [
    { id: "b1", nombre: "Limonada natural", costo: 5000 },
    { id: "b2", nombre: "Jugo de frutas", costo: 6000 },
    { id: "b3", nombre: "Gaseosa", costo: 4000 },
  ],
  POSTRE: [
    { id: "d1", nombre: "Torta de chocolate", costo: 12000 },
    { id: "d2", nombre: "Cheesecake", costo: 14000 },
    { id: "d3", nombre: "Helado artesanal", costo: 8000 },
  ],
};

export default function CalculadoraPlatosPage() {
  const params = useParams();
  const slug = (params?.slug as string) ?? "";

  const [nombrePlato, setNombrePlato] = useState("Menú Ejecutivo");
  const [componentes, setComponentes] = useState<ComponentePlato[]>([
    {
      id: "1",
      tipoComponente: "ENTRADA",
      nombreProducto: "Carpaccio de res",
      costoUnitario: 15000,
      cantidad: 1,
    },
    {
      id: "2",
      tipoComponente: "PLATO_FUERTE",
      nombreProducto: "Lomo en salsa de vino",
      costoUnitario: 35000,
      cantidad: 1,
    },
    {
      id: "3",
      tipoComponente: "BEBIDA",
      nombreProducto: "Limonada natural",
      costoUnitario: 5000,
      cantidad: 1,
    },
    {
      id: "4",
      tipoComponente: "POSTRE",
      nombreProducto: "Torta de chocolate",
      costoUnitario: 12000,
      cantidad: 1,
    },
  ]);
  const [tipoMargen, setTipoMargen] = useState<"PORCENTAJE" | "VALOR_FIJO">("PORCENTAJE");
  const [valorMargen, setValorMargen] = useState(30);

  // Cálculos
  const calculo = useMemo(() => {
    const costoPorTipo = {
      ENTRADA: 0,
      PLATO_FUERTE: 0,
      ENSALADA: 0,
      BEBIDA: 0,
      POSTRE: 0,
    };

    componentes.forEach((comp) => {
      costoPorTipo[comp.tipoComponente] += comp.costoUnitario * comp.cantidad;
    });

    const costoTotal = Object.values(costoPorTipo).reduce((sum, val) => sum + val, 0);

    let margenCalculado: number;
    let precioVenta: number;

    if (tipoMargen === "PORCENTAJE") {
      margenCalculado = costoTotal * (valorMargen / 100);
      precioVenta = costoTotal + margenCalculado;
    } else {
      margenCalculado = valorMargen;
      precioVenta = costoTotal + margenCalculado;
    }

    return {
      costoPorTipo,
      costoTotal,
      margenCalculado,
      precioVenta: Math.round(precioVenta),
      porcentajeMargen:
        tipoMargen === "PORCENTAJE"
          ? valorMargen
          : ((margenCalculado / costoTotal) * 100).toFixed(1),
    };
  }, [componentes, tipoMargen, valorMargen]);

  const agregarComponente = () => {
    const newId = `comp-${Date.now()}`;
    setComponentes([
      ...componentes,
      {
        id: newId,
        tipoComponente: "ENTRADA",
        nombreProducto: "",
        costoUnitario: 0,
        cantidad: 1,
      },
    ]);
  };

  const eliminarComponente = (id: string) => {
    setComponentes(componentes.filter((c) => c.id !== id));
  };

  const actualizarComponente = (
    id: string,
    field: keyof ComponentePlato,
    value: string | number
  ) => {
    setComponentes(
      componentes.map((c) => {
        if (c.id !== id) return c;

        // Si cambia el tipo, resetear producto
        if (field === "tipoComponente") {
          return {
            ...c,
            tipoComponente: value as TipoComponente,
            nombreProducto: "",
            costoUnitario: 0,
          };
        }

        // Si selecciona un producto predefinido
        if (field === "nombreProducto" && typeof value === "string") {
          const tipo = c.tipoComponente;
          const producto = productosPorTipo[tipo].find((p) => p.nombre === value);
          if (producto) {
            return { ...c, nombreProducto: value, costoUnitario: producto.costo };
          }
        }

        return { ...c, [field]: value };
      })
    );
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <ProtectedTenantPage permission="calculadora.ver" pageTitle="Calculadora de Platos">
      <div className="space-y-4">
        {/* Barra de acciones */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm">
            Limpiar
          </Button>
          <Button className="bg-violet-600 hover:bg-violet-700" size="sm">
            <Save className="h-4 w-4 mr-2" />
            Guardar en Menú
          </Button>
        </div>

        {/* Contenido */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Componentes del Plato */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Nombre del Plato</CardTitle>
                </CardHeader>
                <CardContent>
                  <Input
                    value={nombrePlato}
                    onChange={(e) => setNombrePlato(e.target.value)}
                    placeholder="Ej: Menú Ejecutivo Premium"
                    className="text-lg font-medium"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">Componentes del Plato</CardTitle>
                  <Button variant="outline" size="sm" onClick={agregarComponente}>
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {componentes.map((comp) => {
                    const tipoConfig = tipoComponenteConfig[comp.tipoComponente];
                    const Icon = tipoConfig.icon;

                    return (
                      <div
                        key={comp.id}
                        className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
                      >
                        <div className={cn("p-2 rounded-lg", tipoConfig.color)}>
                          <Icon className="h-5 w-5" />
                        </div>

                        <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <Label className="text-xs text-gray-500">Tipo</Label>
                            <Select
                              value={comp.tipoComponente}
                              onValueChange={(val) =>
                                actualizarComponente(comp.id, "tipoComponente", val)
                              }
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.entries(tipoComponenteConfig).map(([key, config]) => (
                                  <SelectItem key={key} value={key}>
                                    {config.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label className="text-xs text-gray-500">Producto</Label>
                            <Select
                              value={comp.nombreProducto}
                              onValueChange={(val) =>
                                actualizarComponente(comp.id, "nombreProducto", val)
                              }
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Seleccionar..." />
                              </SelectTrigger>
                              <SelectContent>
                                {productosPorTipo[comp.tipoComponente].map((prod) => (
                                  <SelectItem key={prod.id} value={prod.nombre}>
                                    {prod.nombre} - {formatCurrency(prod.costo)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label className="text-xs text-gray-500">Cantidad</Label>
                            <Input
                              type="number"
                              min="1"
                              value={comp.cantidad}
                              onChange={(e) =>
                                actualizarComponente(
                                  comp.id,
                                  "cantidad",
                                  parseInt(e.target.value, 10) || 1
                                )
                              }
                              className="mt-1"
                            />
                          </div>

                          <div>
                            <Label className="text-xs text-gray-500">Costo Total</Label>
                            <div className="mt-1 h-10 flex items-center px-3 bg-white border rounded-md font-medium">
                              {formatCurrency(comp.costoUnitario * comp.cantidad)}
                            </div>
                          </div>
                        </div>

                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-gray-400 hover:text-red-500"
                          onClick={() => eliminarComponente(comp.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    );
                  })}

                  {componentes.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <UtensilsCrossed className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p>Agregue componentes al plato</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Panel de Resultados */}
            <div className="lg:col-span-1 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-violet-600" />
                    Configuración de Margen
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Tipo de margen</Label>
                    <Select
                      value={tipoMargen}
                      onValueChange={(val) => setTipoMargen(val as "PORCENTAJE" | "VALOR_FIJO")}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PORCENTAJE">Porcentaje (%)</SelectItem>
                        <SelectItem value="VALOR_FIJO">Valor Fijo ($)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Valor del margen {tipoMargen === "PORCENTAJE" ? "(%)" : "($)"}</Label>
                    <Input
                      type="number"
                      min="0"
                      value={valorMargen}
                      onChange={(e) => setValorMargen(parseFloat(e.target.value) || 0)}
                      className="mt-1"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-violet-50 to-purple-50 border-violet-200">
                <CardHeader>
                  <CardTitle className="text-lg">Resumen de Costos</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Desglose por tipo */}
                  <div className="space-y-2">
                    {Object.entries(calculo.costoPorTipo).map(([tipo, valor]) => {
                      if (valor === 0) return null;
                      const config = tipoComponenteConfig[tipo as TipoComponente];
                      return (
                        <div key={tipo} className="flex justify-between text-sm">
                          <span className="text-gray-600">{config.label}</span>
                          <span className="font-medium">{formatCurrency(valor)}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Costo Total</span>
                      <span className="font-semibold">{formatCurrency(calculo.costoTotal)}</span>
                    </div>
                    <div className="flex justify-between text-violet-600">
                      <span>Margen ({calculo.porcentajeMargen}%)</span>
                      <span className="font-semibold">
                        + {formatCurrency(calculo.margenCalculado)}
                      </span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold">Precio de Venta</span>
                      <span className="text-2xl font-bold text-violet-600">
                        {formatCurrency(calculo.precioVenta)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button className="w-full bg-violet-600 hover:bg-violet-700" size="lg">
                <Save className="h-4 w-4 mr-2" />
                Guardar Plato
              </Button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedTenantPage>
  );
}
