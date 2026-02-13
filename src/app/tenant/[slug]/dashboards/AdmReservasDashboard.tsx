"use client";

/**
 * Dashboard de ADM Restaurante - Versión Premium
 *
 * KPIs dinámicos, gráficos de Recharts y animaciones con Framer Motion.
 */

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTenant } from "@/shared/components/TenantProvider";
import {
  TrendingUp,
  Calendar,
  Users,
  CalendarCheck,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  MoreVertical,
  Clock,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";

// --- Tipos ---
interface DashboardStats {
  reservasHoy: number;
  reservasEsteMes: number;
  reservasConfirmadas: number;
  reservasCotizadas: number;
  eventosEsteMes: number;
  mesasEsteMes: number;
  totalPersonasEsteMes: number;
  tasaConfirmacion: number;
}

interface Reservation {
  id: string;
  clientName: string;
  time: string;
  people: number;
  status: "confirmed" | "pending" | "canceled";
  type: "mesa" | "evento";
}

// --- Componentes Locales ---

const KPICard = ({ title, value, change, icon: Icon, color, index }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
  >
    <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
              {change !== undefined && (
                <span
                  className={cn(
                    "flex items-center text-xs font-bold px-1.5 py-0.5 rounded-full",
                    change >= 0 ? "text-emerald-600 bg-emerald-50" : "text-rose-600 bg-rose-50"
                  )}
                >
                  {change >= 0 ? (
                    <ArrowUpRight className="h-3 w-3 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 mr-0.5" />
                  )}
                  {Math.abs(change)}%
                </span>
              )}
            </div>
          </div>
          <div className={cn("p-3 rounded-2xl", color)}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

export default function AdmReservasDashboard() {
  const { tenantSlug, tenant } = useTenant();
  const tenantName = tenant?.name;
  const [periodo, setPeriodo] = useState("mensual");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Datos simulados para demostración premium si la API no devuelve todo
  const chartData = [
    { name: "Lun", reservas: 12, eventos: 2 },
    { name: "Mar", reservas: 19, eventos: 4 },
    { name: "Mie", reservas: 15, eventos: 3 },
    { name: "Jue", reservas: 22, eventos: 5 },
    { name: "Vie", reservas: 35, eventos: 8 },
    { name: "Sab", reservas: 48, eventos: 12 },
    { name: "Dom", reservas: 42, eventos: 10 },
  ];

  const pieData = [
    { name: "Cenas", value: 45, color: "#7c3aed" },
    { name: "Almuerzos", value: 30, color: "#a78bfa" },
    { name: "Eventos", value: 15, color: "#ddd6fe" },
    { name: "Otros", value: 10, color: "#f5f3ff" },
  ];

  const upcomingReservations: Reservation[] = [
    {
      id: "1",
      clientName: "Familia Rodríguez",
      time: "19:30",
      people: 6,
      status: "confirmed",
      type: "mesa",
    },
    {
      id: "2",
      clientName: "Cena Corporativa Tech",
      time: "20:00",
      people: 15,
      status: "pending",
      type: "evento",
    },
    {
      id: "3",
      clientName: "Juan Pérez",
      time: "20:30",
      people: 2,
      status: "confirmed",
      type: "mesa",
    },
    {
      id: "4",
      clientName: "Boda Civil - M&A",
      time: "21:00",
      people: 40,
      status: "confirmed",
      type: "evento",
    },
  ];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/tenant/${tenantSlug}/dashboard/stats`);
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Error cargando estadísticas:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [tenantSlug]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="text-violet-600">
          <LoadingSpinner size="lg" />
        </div>
        <p className="text-sm text-muted-foreground animate-pulse">
          Preparando tu dashboard premium...
        </p>
      </div>
    );
  }

  const kpis = [
    {
      title: "Reservas Hoy",
      value: stats?.reservasHoy || 0,
      change: 12,
      icon: Calendar,
      color: "text-blue-600 bg-blue-50",
    },
    {
      title: "Reservas del Mes",
      value: stats?.reservasEsteMes || 0,
      change: 8,
      icon: CalendarCheck,
      color: "text-violet-600 bg-violet-50",
    },
    {
      title: "Total Comensales",
      value: stats?.totalPersonasEsteMes.toLocaleString() || "0",
      change: 15,
      icon: Users,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      title: "Tasa de Ocupación",
      value: `${stats?.tasaConfirmacion || 0}%`,
      change: -2,
      icon: TrendingUp,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* --- Encabezado Premium --- */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-bold tracking-tight"
          >
            Panel de Control
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground"
          >
            Bienvenido de nuevo a {tenantName || "tu restaurante"}. Aquí tienes un resumen de hoy.
          </motion.p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={periodo} onValueChange={setPeriodo}>
            <SelectTrigger className="w-[140px] border-none shadow-sm bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semanal">Esta Semana</SelectItem>
              <SelectItem value="mensual">Este Mes</SelectItem>
              <SelectItem value="anual">Este Año</SelectItem>
            </SelectContent>
          </Select>
          <Link href={`/tenant/${tenantSlug}/reservas/nueva`}>
            <Button className="bg-violet-600 hover:bg-violet-700 shadow-lg shadow-violet-200">
              <Plus className="mr-2 h-4 w-4" />
              Nueva Reserva
            </Button>
          </Link>
        </div>
      </div>

      {/* --- KPIs --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, i) => (
          <KPICard key={kpi.title} {...kpi} index={i} />
        ))}
      </div>

      {/* --- Gráficos Principales --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Análisis de Reservas</CardTitle>
              <CardDescription>Flujo de clientes y eventos esta semana</CardDescription>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-violet-600" />
                <span>Mesas</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-violet-300" />
                <span>Eventos</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorReservas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#94a3b8" }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#94a3b8" }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="reservas"
                    stroke="#7c3aed"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorReservas)"
                  />
                  <Area
                    type="monotone"
                    dataKey="eventos"
                    stroke="#ddd6fe"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* --- Distribución --- */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Segmentación</CardTitle>
            <CardDescription>Distribución por tipo de servicio</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center">
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-4 w-full mt-2">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-muted-foreground">{item.name}</span>
                  <span className="text-xs font-bold ml-auto">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* --- Secciones de Datos Inferiores --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Próximas Reservas */}
        <Card className="lg:col-span-2 border-none shadow-sm overflow-hidden">
          <CardHeader className="border-b border-muted/40">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Próximas Reservas</CardTitle>
                <CardDescription>Clientes que llegarán en las próximas horas</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-violet-600 font-medium">
                Ver todas <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-muted/40">
              {upcomingReservations.map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm",
                        res.type === "evento"
                          ? "bg-amber-100 text-amber-600"
                          : "bg-blue-100 text-blue-600"
                      )}
                    >
                      {res.people}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{res.clientName}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="flex items-center text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5 mr-1" /> {res.time}
                        </span>
                        <span
                          className={cn(
                            "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                            res.type === "evento"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-blue-100 text-blue-700"
                          )}
                        >
                          {res.type}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {res.status === "confirmed" ? (
                      <span className="flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full uppercase">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Confirmada
                      </span>
                    ) : (
                      <span className="flex items-center text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full uppercase">
                        <Clock className="h-3 w-3 mr-1" /> Pendiente
                      </span>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Ver detalle</DropdownMenuItem>
                        <DropdownMenuItem>Modificar</DropdownMenuItem>
                        <DropdownMenuItem className="text-rose-600">Cancelar</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Acciones Rápidas / Tips */}
        <div className="space-y-6">
          <Card className="border-none bg-violet-600 text-white shadow-lg shadow-violet-200">
            <CardContent className="p-6">
              <div className="h-12 w-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
                <CalendarCheck className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-bold mb-2">Optimiza tu Gestión</h3>
              <p className="text-violet-100 text-sm mb-4">
                Has tenido un incremento del 15% en reservas de eventos este mes. ¿Quieres crear un
                menú especial para grupos?
              </p>
              <Button
                variant="secondary"
                className="w-full bg-white text-violet-600 hover:bg-violet-50"
              >
                Configurar Menú
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Estado de Staff</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-medium">Cocina Operativa</span>
                <span className="ml-auto text-xs text-muted-foreground">Normal</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-medium">Servicio Mesas</span>
                <span className="ml-auto text-xs text-muted-foreground">Normal</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-amber-500" />
                <span className="text-sm font-medium">Recepción</span>
                <span className="ml-auto text-xs text-muted-foreground">Carga Alta</span>
              </div>
              <Button variant="outline" className="w-full text-xs mt-2">
                Gestionar Equipo
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
