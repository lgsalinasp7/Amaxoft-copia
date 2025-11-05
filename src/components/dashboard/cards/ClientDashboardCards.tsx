"use client";

import React from "react";
import { FileText, DollarSign, FolderOpen, Award, ArrowUpRight, AlertCircle } from "lucide-react";
import KPICard from "../shared/KPICard";

export default function ClientDashboardCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
      {/* Cotizaciones Activas */}
      <KPICard
        title="Cotizaciones Activas"
        value="3"
        icon={FileText}
        iconColor="text-[#166099]"
        iconBgColor="bg-blue-50"
        badge="ACTIVAS"
        badgeColor="bg-blue-100 text-[#166099]"
        footer={{
          label: "Pendientes pago",
          value: "2",
          color: "text-[#166099]",
        }}
      />

      {/* Pagos Pendientes */}
      <KPICard
        title="Pagos Pendientes"
        value="$850K"
        icon={DollarSign}
        iconColor="text-[#cc131c]"
        iconBgColor="bg-red-50"
        alert={true}
        borderColor="border-red-200"
        footer={{
          label: "Vence en",
          value: "3 días",
          color: "text-[#cc131c]",
        }}
      />

      {/* Proyectos en Curso */}
      <KPICard
        title="Proyectos en Curso"
        value="2"
        icon={FolderOpen}
        iconColor="text-green-600"
        iconBgColor="bg-green-50"
        trend="up"
        trendValue="+1"
        footer={{
          label: "Progreso",
          value: "68%",
          color: "text-green-600",
        }}
      />

      {/* Membresía Actual */}
      <KPICard
        title="Membresía PRO"
        description="Plan Premium"
        value="PRO"
        icon={Award}
        iconColor="text-purple-600"
        iconBgColor="bg-purple-50"
        badge="PRO"
        badgeColor="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700"
        footer={{
          label: "Renovación",
          value: "15 días",
          color: "text-purple-600",
        }}
      />
    </div>
  );
}
