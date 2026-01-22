/**
 * Página de Reportes del Tenant
 *
 * Muestra métricas y reportes completos:
 * - Progreso general del portafolio
 * - Carga de trabajo por usuario
 * - Análisis de costos
 * - Órdenes atrasadas
 * - Tiempo estimado vs real
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  Activity,
  FileText,
  Download,
  RefreshCw,
  PieChart,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

// Tipos de reportes
interface ReporteProgresoGeneral {
  totalOrdenes: number;
  ordenesPorEstado: {
    estado: string;
    cantidad: number;
    porcentaje: number;
    color: string;
  }[];
  progresoPromedio: number;
  ordenesAtrasadas: number;
  ordenesCriticas: number;
  ordenesCompletadasMes: number;
  tendencia: {
    fecha: string;
    completadas: number;
    nuevas: number;
    enProgreso: number;
  }[];
  metricas: {
    tiempoPromedioComplecion: number;
    tasaCumplimiento: number;
    costoPromedio: number;
  };
}

interface ReporteCargaTrabajo {
  recursosHumanos: {
    id: string;
    nombre: string;
    cargo?: string;
    horasAsignadas: number;
    horasTrabajadas: number;
    horasDisponibles: number;
    porcentajeOcupacion: number;
    ordenesAsignadas: number;
    actividadesEnProgreso: number;
    actividadesCompletadas: number;
    eficiencia: number;
  }[];
  promedioCargaEquipo: number;
  recursoMasOcupado: string;
  recursoMenosOcupado: string;
  alertaSobrecarga: {
    recursoId: string;
    nombre: string;
    porcentaje: number;
  }[];
}

interface ReporteCostosGeneral {
  totalPresupuestado: number;
  totalGastado: number;
  diferenciaTotalTotal: number;
  porcentajeEjecucion: number;
  ordenesSobrePresupuesto: number;
  ordenesBajoPresupuesto: number;
  distribucionPorCategoria: {
    categoria: string;
    monto: number;
    porcentaje: number;
  }[];
}

interface ReporteAtrasadas {
  ordenes: {
    id: string;
    numero: string;
    nombre: string;
    diasAtraso: number;
    fechaFinEstimada: Date;
    porcentajeAvance: number;
    responsable: string;
    prioridad: string;
    actividadesPendientes: number;
  }[];
  totalAtrasadas: number;
  promedioDiasAtraso: number;
  impactoEstimado: number;
  ordenMasAtrasada: string;
}

// Datos mock para demostración
const mockProgresoGeneral: ReporteProgresoGeneral = {
  totalOrdenes: 24,
  ordenesPorEstado: [
    { estado: "PENDIENTE", cantidad: 5, porcentaje: 21, color: "#6B7280" },
    { estado: "EN_PROGRESO", cantidad: 12, porcentaje: 50, color: "#3B82F6" },
    { estado: "PAUSADA", cantidad: 2, porcentaje: 8, color: "#F59E0B" },
    { estado: "COMPLETADA", cantidad: 4, porcentaje: 17, color: "#10B981" },
    { estado: "CANCELADA", cantidad: 1, porcentaje: 4, color: "#EF4444" },
  ],
  progresoPromedio: 58,
  ordenesAtrasadas: 3,
  ordenesCriticas: 4,
  ordenesCompletadasMes: 4,
  tendencia: [
    { fecha: "Sem 1", completadas: 2, nuevas: 3, enProgreso: 8 },
    { fecha: "Sem 2", completadas: 1, nuevas: 4, enProgreso: 11 },
    { fecha: "Sem 3", completadas: 3, nuevas: 2, enProgreso: 10 },
    { fecha: "Sem 4", completadas: 4, nuevas: 1, enProgreso: 12 },
  ],
  metricas: {
    tiempoPromedioComplecion: 18,
    tasaCumplimiento: 82,
    costoPromedio: 32500000,
  },
};

const mockCargaTrabajo: ReporteCargaTrabajo = {
  recursosHumanos: [
    {
      id: "u1",
      nombre: "Juan Pérez",
      cargo: "Desarrollador Senior",
      horasAsignadas: 35,
      horasTrabajadas: 32,
      horasDisponibles: 5,
      porcentajeOcupacion: 88,
      ordenesAsignadas: 4,
      actividadesEnProgreso: 3,
      actividadesCompletadas: 8,
      eficiencia: 109,
    },
    {
      id: "u2",
      nombre: "María García",
      cargo: "Analista de Sistemas",
      horasAsignadas: 42,
      horasTrabajadas: 40,
      horasDisponibles: 0,
      porcentajeOcupacion: 105,
      ordenesAsignadas: 5,
      actividadesEnProgreso: 4,
      actividadesCompletadas: 12,
      eficiencia: 105,
    },
    {
      id: "u3",
      nombre: "Carlos López",
      cargo: "Desarrollador Junior",
      horasAsignadas: 28,
      horasTrabajadas: 30,
      horasDisponibles: 12,
      porcentajeOcupacion: 70,
      ordenesAsignadas: 3,
      actividadesEnProgreso: 2,
      actividadesCompletadas: 5,
      eficiencia: 93,
    },
    {
      id: "u4",
      nombre: "Ana Torres",
      cargo: "QA Engineer",
      horasAsignadas: 32,
      horasTrabajadas: 28,
      horasDisponibles: 8,
      porcentajeOcupacion: 80,
      ordenesAsignadas: 6,
      actividadesEnProgreso: 2,
      actividadesCompletadas: 15,
      eficiencia: 114,
    },
  ],
  promedioCargaEquipo: 86,
  recursoMasOcupado: "María García",
  recursoMenosOcupado: "Carlos López",
  alertaSobrecarga: [{ recursoId: "u2", nombre: "María García", porcentaje: 105 }],
};

const mockCostosGeneral: ReporteCostosGeneral = {
  totalPresupuestado: 250000000,
  totalGastado: 232500000,
  diferenciaTotalTotal: -17500000,
  porcentajeEjecucion: 93,
  ordenesSobrePresupuesto: 3,
  ordenesBajoPresupuesto: 8,
  distribucionPorCategoria: [
    { categoria: "Mano de Obra", monto: 139500000, porcentaje: 60 },
    { categoria: "Materiales", monto: 58125000, porcentaje: 25 },
    { categoria: "Licencias", monto: 23250000, porcentaje: 10 },
    { categoria: "Otros", monto: 11625000, porcentaje: 5 },
  ],
};

const mockAtrasadas: ReporteAtrasadas = {
  ordenes: [
    {
      id: "1",
      numero: "OT-2025-000005",
      nombre: "Actualización módulo de pagos",
      diasAtraso: 8,
      fechaFinEstimada: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      porcentajeAvance: 72,
      responsable: "Juan Pérez",
      prioridad: "ALTA",
      actividadesPendientes: 3,
    },
    {
      id: "2",
      numero: "OT-2025-000008",
      nombre: "Integración API externa",
      diasAtraso: 5,
      fechaFinEstimada: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      porcentajeAvance: 85,
      responsable: "María García",
      prioridad: "MEDIA",
      actividadesPendientes: 2,
    },
    {
      id: "3",
      numero: "OT-2025-000012",
      nombre: "Documentación técnica",
      diasAtraso: 3,
      fechaFinEstimada: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      porcentajeAvance: 60,
      responsable: "Carlos López",
      prioridad: "BAJA",
      actividadesPendientes: 4,
    },
  ],
  totalAtrasadas: 3,
  promedioDiasAtraso: 5,
  impactoEstimado: 8000000,
  ordenMasAtrasada: "OT-2025-000005",
};

export default function ReportesPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  const [progreso, setProgreso] = useState<ReporteProgresoGeneral | null>(null);
  const [cargaTrabajo, setCargaTrabajo] = useState<ReporteCargaTrabajo | null>(null);
  const [costos, setCostos] = useState<ReporteCostosGeneral | null>(null);
  const [atrasadas, setAtrasadas] = useState<ReporteAtrasadas | null>(null);
  const [periodo, setPeriodo] = useState("mes");
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("general");

  useEffect(() => {
    // Simular carga de datos - En producción usar API real
    setIsLoading(true);
    setTimeout(() => {
      setProgreso(mockProgresoGeneral);
      setCargaTrabajo(mockCargaTrabajo);
      setCostos(mockCostosGeneral);
      setAtrasadas(mockAtrasadas);
      setIsLoading(false);
    }, 800);
  }, [slug, periodo]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-gray-500">Cargando reportes...</p>
        </div>
      </div>
    );
  }

  return (
    <ProtectedTenantPage permission="reportes.ver" pageTitle="Reportes y Métricas">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">📊 Reportes y Métricas</h1>
            <p className="text-gray-500">Análisis completo de tus órdenes de trabajo</p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={periodo} onValueChange={setPeriodo}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semana">Esta semana</SelectItem>
                <SelectItem value="mes">Este mes</SelectItem>
                <SelectItem value="trimestre">Trimestre</SelectItem>
                <SelectItem value="anio">Este año</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4" />
            </Button>
            <PermissionGate permission="reportes.exportar">
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Exportar
              </Button>
            </PermissionGate>
          </div>
        </div>

        {/* KPIs principales */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Órdenes Totales</p>
                  <p className="text-3xl font-bold">{progreso?.totalOrdenes}</p>
                  <p className="flex items-center text-xs text-green-600 mt-1">
                    <ArrowUp className="h-3 w-3 mr-1" />+{progreso?.ordenesCompletadasMes}{" "}
                    completadas este mes
                  </p>
                </div>
                <div className="rounded-full bg-blue-100 p-3">
                  <BarChart3 className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Tasa de Cumplimiento</p>
                  <p className="text-3xl font-bold">{progreso?.metricas.tasaCumplimiento}%</p>
                  <p className="flex items-center text-xs text-gray-500 mt-1">
                    <Minus className="h-3 w-3 mr-1" />
                    Objetivo: 85%
                  </p>
                </div>
                <div className="rounded-full bg-green-100 p-3">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Progreso Promedio</p>
                  <p className="text-3xl font-bold">{progreso?.progresoPromedio}%</p>
                  <p className="flex items-center text-xs text-blue-600 mt-1">
                    <Activity className="h-3 w-3 mr-1" />
                    {
                      progreso?.ordenesPorEstado.find((e) => e.estado === "EN_PROGRESO")?.cantidad
                    }{" "}
                    en progreso
                  </p>
                </div>
                <div className="rounded-full bg-yellow-100 p-3">
                  <TrendingUp className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Órdenes Atrasadas</p>
                  <p className="text-3xl font-bold">{progreso?.ordenesAtrasadas}</p>
                  <p className="flex items-center text-xs text-red-600 mt-1">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {progreso?.ordenesCriticas} críticas
                  </p>
                </div>
                <div className="rounded-full bg-red-100 p-3">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs de reportes */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general">📈 General</TabsTrigger>
            <TabsTrigger value="equipo">👥 Equipo</TabsTrigger>
            <TabsTrigger value="costos">💰 Costos</TabsTrigger>
            <TabsTrigger value="atrasadas">⚠️ Atrasadas</TabsTrigger>
          </TabsList>

          {/* Tab General */}
          <TabsContent value="general" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Distribución por estado */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Distribución por Estado
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {progreso?.ordenesPorEstado.map((estado) => (
                      <div key={estado.estado}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: estado.color }}
                            />
                            {estado.estado.replace("_", " ")}
                          </span>
                          <span className="font-medium">
                            {estado.cantidad} ({estado.porcentaje}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${estado.porcentaje}%`,
                              backgroundColor: estado.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Tendencia semanal */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Tendencia Semanal
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-around h-48">
                    {progreso?.tendencia.map((sem, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-2">
                        <div className="flex gap-1 items-end h-36">
                          <div
                            className="w-4 bg-green-500 rounded-t"
                            style={{ height: `${sem.completadas * 20}px` }}
                            title={`Completadas: ${sem.completadas}`}
                          />
                          <div
                            className="w-4 bg-blue-500 rounded-t"
                            style={{ height: `${sem.enProgreso * 8}px` }}
                            title={`En progreso: ${sem.enProgreso}`}
                          />
                          <div
                            className="w-4 bg-gray-400 rounded-t"
                            style={{ height: `${sem.nuevas * 15}px` }}
                            title={`Nuevas: ${sem.nuevas}`}
                          />
                        </div>
                        <span className="text-xs text-gray-500">{sem.fecha}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-center gap-6 mt-4">
                    <span className="flex items-center gap-2 text-xs">
                      <span className="w-3 h-3 bg-green-500 rounded" /> Completadas
                    </span>
                    <span className="flex items-center gap-2 text-xs">
                      <span className="w-3 h-3 bg-blue-500 rounded" /> En progreso
                    </span>
                    <span className="flex items-center gap-2 text-xs">
                      <span className="w-3 h-3 bg-gray-400 rounded" /> Nuevas
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Métricas adicionales */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="p-6 text-center">
                <Clock className="mx-auto h-8 w-8 text-blue-500 mb-2" />
                <p className="text-3xl font-bold">{progreso?.metricas.tiempoPromedioComplecion}</p>
                <p className="text-sm text-gray-500">Días promedio de completación</p>
              </Card>
              <Card className="p-6 text-center">
                <DollarSign className="mx-auto h-8 w-8 text-green-500 mb-2" />
                <p className="text-2xl font-bold">
                  {formatCurrency(progreso?.metricas.costoPromedio || 0)}
                </p>
                <p className="text-sm text-gray-500">Costo promedio por orden</p>
              </Card>
              <Card className="p-6 text-center">
                <CheckCircle className="mx-auto h-8 w-8 text-green-500 mb-2" />
                <p className="text-3xl font-bold">{progreso?.metricas.tasaCumplimiento}%</p>
                <p className="text-sm text-gray-500">Tasa de cumplimiento</p>
              </Card>
            </div>
          </TabsContent>

          {/* Tab Equipo */}
          <TabsContent value="equipo" className="space-y-6">
            {/* Resumen del equipo */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="p-4 text-center">
                <p className="text-3xl font-bold text-blue-600">
                  {cargaTrabajo?.recursosHumanos.length}
                </p>
                <p className="text-sm text-gray-500">Miembros del equipo</p>
              </Card>
              <Card className="p-4 text-center">
                <p className="text-3xl font-bold">{cargaTrabajo?.promedioCargaEquipo}%</p>
                <p className="text-sm text-gray-500">Carga promedio</p>
              </Card>
              <Card className="p-4 text-center bg-green-50">
                <p className="text-xl font-bold text-green-600">
                  {cargaTrabajo?.recursoMenosOcupado}
                </p>
                <p className="text-sm text-green-600">Menor carga</p>
              </Card>
              <Card className="p-4 text-center bg-red-50">
                <p className="text-xl font-bold text-red-600">{cargaTrabajo?.recursoMasOcupado}</p>
                <p className="text-sm text-red-600">Mayor carga</p>
              </Card>
            </div>

            {/* Lista de recursos */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Carga de Trabajo por Usuario
                </CardTitle>
                <CardDescription>Distribución de trabajo y eficiencia del equipo</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {cargaTrabajo?.recursosHumanos.map((usuario) => {
                    const sobrecargado = usuario.porcentajeOcupacion > 100;
                    const eficienciaColor =
                      usuario.eficiencia >= 100
                        ? "text-green-600"
                        : usuario.eficiencia >= 80
                          ? "text-yellow-600"
                          : "text-red-600";

                    return (
                      <div
                        key={usuario.id}
                        className={`rounded-lg border p-4 ${sobrecargado ? "border-red-200 bg-red-50" : ""}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-semibold text-blue-600">
                            {usuario.nombre.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <div>
                                <span className="font-medium">{usuario.nombre}</span>
                                {usuario.cargo && (
                                  <span className="text-sm text-gray-500 ml-2">
                                    • {usuario.cargo}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3">
                                <Badge variant="outline" className={eficienciaColor}>
                                  {usuario.eficiencia}% eficiencia
                                </Badge>
                                {sobrecargado && (
                                  <Badge variant="destructive">⚠️ Sobrecargado</Badge>
                                )}
                              </div>
                            </div>
                            <div className="h-2 rounded-full bg-gray-200 mb-2">
                              <div
                                className={`h-full rounded-full ${
                                  sobrecargado ? "bg-red-500" : "bg-blue-600"
                                }`}
                                style={{ width: `${Math.min(usuario.porcentajeOcupacion, 100)}%` }}
                              />
                            </div>
                            <div className="flex gap-6 text-sm text-gray-500">
                              <span>
                                <strong>{usuario.horasAsignadas}h</strong> asignadas
                              </span>
                              <span>
                                <strong>{usuario.horasTrabajadas}h</strong> trabajadas
                              </span>
                              <span>
                                <strong>{usuario.ordenesAsignadas}</strong> órdenes
                              </span>
                              <span>
                                <strong>{usuario.actividadesEnProgreso}</strong> en progreso
                              </span>
                              <span className="text-green-600">
                                <strong>{usuario.actividadesCompletadas}</strong> completadas
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Costos */}
          <TabsContent value="costos" className="space-y-6">
            {/* Resumen financiero */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="p-4">
                <p className="text-sm text-gray-500">Presupuesto Total</p>
                <p className="text-xl font-bold">
                  {formatCurrency(costos?.totalPresupuestado || 0)}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-sm text-gray-500">Total Ejecutado</p>
                <p className="text-xl font-bold">{formatCurrency(costos?.totalGastado || 0)}</p>
              </Card>
              <Card
                className={`p-4 ${(costos?.diferenciaTotalTotal || 0) < 0 ? "bg-green-50" : "bg-red-50"}`}
              >
                <p className="text-sm text-gray-500">Diferencia</p>
                <p
                  className={`text-xl font-bold ${(costos?.diferenciaTotalTotal || 0) < 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {formatCurrency(costos?.diferenciaTotalTotal || 0)}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-sm text-gray-500">% Ejecución</p>
                <p className="text-xl font-bold">{costos?.porcentajeEjecucion}%</p>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Distribución por categoría */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Distribución por Categoría
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {costos?.distribucionPorCategoria.map((cat, idx) => {
                      const colores = ["#3B82F6", "#10B981", "#F59E0B", "#6B7280"];
                      return (
                        <div key={cat.categoria}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="flex items-center gap-2">
                              <span
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: colores[idx] }}
                              />
                              {cat.categoria}
                            </span>
                            <span className="font-medium">
                              {formatCurrency(cat.monto)} ({cat.porcentaje}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-gray-200">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${cat.porcentaje}%`,
                                backgroundColor: colores[idx],
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Estado de órdenes */}
              <Card>
                <CardHeader>
                  <CardTitle>Estado Presupuestario de Órdenes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg bg-red-50 border border-red-200">
                      <div className="flex items-center gap-3">
                        <ArrowUp className="h-6 w-6 text-red-500" />
                        <div>
                          <p className="font-medium text-red-700">Sobre presupuesto</p>
                          <p className="text-sm text-red-600">
                            Órdenes que excedieron su presupuesto
                          </p>
                        </div>
                      </div>
                      <p className="text-3xl font-bold text-red-600">
                        {costos?.ordenesSobrePresupuesto}
                      </p>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg bg-green-50 border border-green-200">
                      <div className="flex items-center gap-3">
                        <ArrowDown className="h-6 w-6 text-green-500" />
                        <div>
                          <p className="font-medium text-green-700">Bajo presupuesto</p>
                          <p className="text-sm text-green-600">Órdenes con ahorro de costos</p>
                        </div>
                      </div>
                      <p className="text-3xl font-bold text-green-600">
                        {costos?.ordenesBajoPresupuesto}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab Atrasadas */}
          <TabsContent value="atrasadas" className="space-y-6">
            {/* Resumen de atrasos */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="p-4 text-center bg-red-50 border-red-200">
                <p className="text-4xl font-bold text-red-600">{atrasadas?.totalAtrasadas}</p>
                <p className="text-sm text-red-600">Órdenes atrasadas</p>
              </Card>
              <Card className="p-4 text-center">
                <p className="text-4xl font-bold">{atrasadas?.promedioDiasAtraso}</p>
                <p className="text-sm text-gray-500">Días promedio de atraso</p>
              </Card>
              <Card className="p-4 text-center">
                <p className="text-xl font-bold text-red-600">{atrasadas?.ordenMasAtrasada}</p>
                <p className="text-sm text-gray-500">Orden más atrasada</p>
              </Card>
              <Card className="p-4 text-center">
                <p className="text-xl font-bold text-red-600">
                  {formatCurrency(atrasadas?.impactoEstimado || 0)}
                </p>
                <p className="text-sm text-gray-500">Impacto estimado</p>
              </Card>
            </div>

            {/* Lista de órdenes atrasadas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  Detalle de Órdenes Atrasadas
                </CardTitle>
              </CardHeader>
              <CardContent>
                {atrasadas?.ordenes.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
                    <p className="text-lg font-medium text-green-700">¡Excelente!</p>
                    <p className="text-gray-500">No hay órdenes atrasadas</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                            Orden
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                            Responsable
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                            Prioridad
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                            Días Atraso
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                            Progreso
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                            Pendientes
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {atrasadas?.ordenes.map((orden) => (
                          <tr key={orden.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <p className="font-medium">{orden.numero}</p>
                              <p className="text-sm text-gray-500">{orden.nombre}</p>
                            </td>
                            <td className="px-4 py-3 text-sm">{orden.responsable}</td>
                            <td className="px-4 py-3">
                              <Badge
                                variant={
                                  orden.prioridad === "ALTA" || orden.prioridad === "URGENTE"
                                    ? "destructive"
                                    : "secondary"
                                }
                              >
                                {orden.prioridad}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-red-600 font-semibold">
                                {orden.diasAtraso} días
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-20 h-2 bg-gray-200 rounded-full">
                                  <div
                                    className="h-full bg-blue-600 rounded-full"
                                    style={{ width: `${orden.porcentajeAvance}%` }}
                                  />
                                </div>
                                <span className="text-sm">{orden.porcentajeAvance}%</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-sm">
                              {orden.actividadesPendientes} actividades
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ProtectedTenantPage>
  );
}
