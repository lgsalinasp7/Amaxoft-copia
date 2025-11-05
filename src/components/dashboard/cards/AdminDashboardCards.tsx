"use client";

import React from "react";
import {
  Users,
  UserPlus,
  ClipboardList,
  XCircle,
  DollarSign,
  CreditCard,
  FolderOpen,
  FileText,
  AlertCircle,
  ArrowUpRight,
  Hourglass,
} from "lucide-react";
import KPICard from "../shared/KPICard";

export default function AdminDashboardCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
      {/* Total Usuarios Activos */}
      <KPICard
        title="Usuarios Activos"
        value="1,247"
        icon={Users}
        iconColor="text-[#166099]"
        iconBgColor="bg-blue-50"
        trend="up"
        trendValue="+12%"
        footer={{
          label: "Nuevos este mes",
          value: "89",
          color: "text-[#166099]",
        }}
      />

      {/* Usuarios Pendientes Aprobación */}
      <KPICard
        title="Pendientes Aprobación"
        value="23"
        icon={UserPlus}
        iconColor="text-[#cc131c]"
        iconBgColor="bg-red-50"
        alert={true}
        borderColor="border-red-200"
        footer={{
          label: "Últimas 24 horas",
          value: "15",
          color: "text-[#cc131c]",
        }}
      />

      {/* Cotizaciones Sin Asignar */}
      <KPICard
        title="Sin Asignar"
        value="8"
        icon={ClipboardList}
        iconColor="text-amber-600"
        iconBgColor="bg-amber-50"
        alert={true}
        borderColor="border-amber-200"
        footer={{
          label: "Más antigua",
          value: "18h",
          color: "text-amber-600",
        }}
      />

      {/* Cotizaciones Expiradas */}
      <KPICard
        title="Cotizaciones Expiradas"
        value="5"
        icon={XCircle}
        iconColor="text-[#cc131c]"
        iconBgColor="bg-red-50"
        alert={true}
        borderColor="border-red-300"
        footer={{
          label: ">24 horas",
          value: "Resolver",
          color: "text-[#cc131c]",
        }}
      />

      {/* Recaudos del Mes */}
      <KPICard
        title="Recaudos del Mes"
        value="$48.5M"
        icon={DollarSign}
        iconColor="text-green-600"
        iconBgColor="bg-green-50"
        trend="up"
        trendValue="+22%"
        footer={{
          label: "vs. mes anterior",
          value: "+$8.7M",
          color: "text-green-600",
        }}
      />

      {/* CxC Pendientes */}
      <KPICard
        title="CxC Pendientes"
        value="$3.2M"
        icon={CreditCard}
        iconColor="text-orange-600"
        iconBgColor="bg-orange-50"
        alert={true}
        footer={{
          label: "Vencidas",
          value: "$850K",
          color: "text-[#cc131c]",
        }}
      />

      {/* Proyectos Activos */}
      <KPICard
        title="Proyectos Activos"
        value="156"
        icon={FolderOpen}
        iconColor="text-purple-600"
        iconBgColor="bg-purple-50"
        trend="up"
        trendValue="+8"
        footer={{
          label: "Completados",
          value: "89",
          color: "text-purple-600",
        }}
      />

      {/* Documentos Pendientes */}
      <KPICard
        title="Documentos por Validar"
        value="12"
        icon={FileText}
        iconColor="text-[#166099]"
        iconBgColor="bg-blue-50"
        alert={true}
        borderColor="border-blue-200"
        footer={{
          label: "Últimas 48 horas",
          value: "8",
          color: "text-[#166099]",
        }}
      />
    </div>
  );
}
