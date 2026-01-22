"use client";

/**
 * Calendario de Reservas
 *
 * Dashboard principal del módulo de reservas con vista de calendario mensual
 */

import React, { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Filter,
  Clock,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

// Tipos
interface Reserva {
  id: string;
  numero: string;
  tipoReserva: "MESA" | "EVENTO";
  nombreResponsable: string;
  fecha: string;
  horaInicio: string;
  numeroPersonas: number;
  estado:
    | "COTIZADO"
    | "CONFIRMADO"
    | "ANTICIPO_PAGADO"
    | "CIERRE_TERMINACION"
    | "CIERRE_CANCELACION";
  motivo?: { id: string; nombre: string };
}

// Constantes de estado
const estadoConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  COTIZADO: { label: "Cotizado", color: "text-blue-700", bgColor: "bg-blue-100" },
  CONFIRMADO: { label: "Confirmado", color: "text-green-700", bgColor: "bg-green-100" },
  ANTICIPO_PAGADO: { label: "Anticipo Pagado", color: "text-purple-700", bgColor: "bg-purple-100" },
  CIERRE_TERMINACION: { label: "Terminado", color: "text-gray-700", bgColor: "bg-gray-100" },
  CIERRE_CANCELACION: { label: "Cancelado", color: "text-red-700", bgColor: "bg-red-100" },
};

const tipoConfig: Record<string, { label: string; color: string }> = {
  MESA: { label: "MESA", color: "bg-blue-500" },
  EVENTO: { label: "EVENTO", color: "bg-yellow-500" },
};

// Helpers
const getDaysInMonth = (year: number, month: number) => {
  return new Date(year, month + 1, 0).getDate();
};

const getFirstDayOfMonth = (year: number, month: number) => {
  return new Date(year, month, 1).getDay();
};

const formatDate = (date: Date) => {
  return date.toISOString().split("T")[0];
};

// Componente de celda del día
function DayCell({
  day,
  month,
  year,
  reservas,
  isToday,
  isSelected,
  onClick,
}: {
  day: number;
  month: number;
  year: number;
  reservas: Reserva[];
  isToday: boolean;
  isSelected: boolean;
  onClick: () => void;
}) {
  const fecha = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const reservasDelDia = reservas.filter((r) => r.fecha === fecha);

  return (
    <div
      onClick={onClick}
      className={cn(
        "min-h-[100px] p-1 border border-gray-200 cursor-pointer transition-colors",
        isToday && "bg-violet-50",
        isSelected && "ring-2 ring-violet-500",
        "hover:bg-gray-50"
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <span
          className={cn(
            "w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium",
            isToday && "bg-violet-600 text-white"
          )}
        >
          {day}
        </span>
      </div>
      <div className="space-y-1">
        {reservasDelDia.slice(0, 3).map((reserva) => (
          <div
            key={reserva.id}
            className={cn(
              "text-xs px-1.5 py-0.5 rounded truncate",
              tipoConfig[reserva.tipoReserva].color,
              "text-white"
            )}
          >
            {reserva.horaInicio} {reserva.tipoReserva === "MESA" ? "Mes..." : "Eve..."}
          </div>
        ))}
        {reservasDelDia.length > 3 && (
          <div className="text-xs text-gray-500 px-1">+{reservasDelDia.length - 3} más</div>
        )}
      </div>
    </div>
  );
}

// Componente de reserva en el panel lateral
function ReservaSidebar({ reserva }: { reserva: Reserva }) {
  const estado = estadoConfig[reserva.estado];
  const tipo = tipoConfig[reserva.tipoReserva];

  return (
    <div className="border-l-4 border-l-violet-500 bg-white rounded-r-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={cn("w-2 h-2 rounded-full", tipo.color)} />
          <span className="text-xs font-medium text-gray-500">{tipo.label}</span>
        </div>
        <Badge className={cn(estado.bgColor, estado.color, "border-0 text-xs")}>
          {estado.label}
        </Badge>
      </div>
      <h4 className="font-semibold text-gray-900">{reserva.nombreResponsable}</h4>
      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
        <div className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          <span>{reserva.horaInicio}</span>
        </div>
        <div className="flex items-center gap-1">
          <Users className="h-3.5 w-3.5" />
          <span>{reserva.numeroPersonas} pers.</span>
        </div>
      </div>
    </div>
  );
}

// Componente Principal
export default function CalendarioReservasPage() {
  const params = useParams();
  const slug = (params?.slug as string) ?? "";

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [searchQuery, setSearchQuery] = useState("");

  // Mock data - En producción se carga desde API
  const [reservas] = useState<Reserva[]>([
    {
      id: "1",
      numero: "RES-000001",
      tipoReserva: "MESA",
      nombreResponsable: "Juan Perez",
      fecha: formatDate(new Date()),
      horaInicio: "19:30",
      numeroPersonas: 4,
      estado: "CONFIRMADO",
      motivo: { id: "1", nombre: "Cumpleaños" },
    },
    {
      id: "2",
      numero: "RES-000002",
      tipoReserva: "EVENTO",
      nombreResponsable: "Empresa ABC",
      fecha: formatDate(new Date()),
      horaInicio: "20:00",
      numeroPersonas: 25,
      estado: "ANTICIPO_PAGADO",
      motivo: { id: "3", nombre: "Cena Empresarial" },
    },
    {
      id: "3",
      numero: "RES-000003",
      tipoReserva: "MESA",
      nombreResponsable: "Maria Rodriguez",
      fecha: formatDate(new Date()),
      horaInicio: "13:00",
      numeroPersonas: 2,
      estado: "COTIZADO",
    },
  ]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOfMonth = getFirstDayOfMonth(year, month);

  const monthNames = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ];

  const dayNames = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];

  const today = new Date();
  const isToday = (day: number) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const isSelected = (day: number): boolean =>
    selectedDate !== null &&
    day === selectedDate.getDate() &&
    month === selectedDate.getMonth() &&
    year === selectedDate.getFullYear();

  const reservasDelDiaSeleccionado = useMemo(() => {
    if (!selectedDate) return [];
    const fecha = formatDate(selectedDate);
    return reservas.filter((r) => r.fecha === fecha);
  }, [selectedDate, reservas]);

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  return (
    <ProtectedTenantPage permission="reservas.ver" pageTitle="Calendario de Reservas">
      <div className="space-y-4">
        {/* Barra de acciones */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar reservas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
            <PermissionGate permission="reservas.crear">
              <Link href={`/tenant/${slug}/reservas/nueva`}>
                <Button className="bg-violet-600 hover:bg-violet-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Reserva
                </Button>
              </Link>
            </PermissionGate>
          </div>
        </div>

        {/* Contenido principal */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Calendario */}
            <div className="lg:col-span-3">
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl font-semibold">
                      {monthNames[month]} {year}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="icon" onClick={goToPreviousMonth}>
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" onClick={goToToday}>
                        Hoy
                      </Button>
                      <Button variant="outline" size="icon" onClick={goToNextMonth}>
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Días de la semana */}
                  <div className="grid grid-cols-7 mb-2">
                    {dayNames.map((day) => (
                      <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Celdas del calendario */}
                  <div className="grid grid-cols-7">
                    {/* Celdas vacías al inicio */}
                    {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                      <div key={`empty-${i}`} className="min-h-[100px] border border-gray-100" />
                    ))}

                    {/* Días del mes */}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                      const day = i + 1;
                      return (
                        <DayCell
                          key={day}
                          day={day}
                          month={month}
                          year={year}
                          reservas={reservas}
                          isToday={isToday(day)}
                          isSelected={isSelected(day)}
                          onClick={() => setSelectedDate(new Date(year, month, day))}
                        />
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Panel Lateral - Reservas del Día */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold">Reservas del Día</CardTitle>
                    <Badge variant="outline" className="text-violet-600">
                      {selectedDate?.getDate()} {monthNames[selectedDate?.getMonth() || 0]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {reservasDelDiaSeleccionado.length > 0 ? (
                    <div className="space-y-4">
                      {reservasDelDiaSeleccionado.map((reserva) => (
                        <ReservaSidebar key={reserva.id} reserva={reserva} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p>No hay reservas para este día</p>
                    </div>
                  )}

                  {reservasDelDiaSeleccionado.length > 0 && (
                    <div className="mt-6 pt-4 border-t">
                      <Button variant="link" className="text-violet-600 w-full">
                        Ver todas las reservas →
                      </Button>
                    </div>
                  )}

                  {/* Indicador de sincronización */}
                  {reservasDelDiaSeleccionado.length > 0 && (
                    <div className="mt-4 flex items-center justify-center gap-2 text-sm text-green-600 bg-green-50 rounded-lg py-2">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Sincronizado: {reservasDelDiaSeleccionado.length} reservaciones nuevas hoy
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </ProtectedTenantPage>
  );
}
