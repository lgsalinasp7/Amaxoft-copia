"use client";

import React from "react";
import {
  Users,
  Timer,
  DollarSign,
  TrendingUp,
  ClipboardList,
  UserCheck,
  AlertCircle,
} from "lucide-react";
import KPICard from "../shared/KPICard";
import AlertCard from "../shared/AlertCard";
import StatCard from "../shared/StatCard";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function AsesorDashboardCards() {
  const router = useRouter();

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        {/* Clientes Asignados */}
        <KPICard
          title="Clientes Asignados"
          value="24"
          icon={Users}
          iconColor="text-[#166099]"
          iconBgColor="bg-blue-50"
          trend="up"
          trendValue="+5"
          footer={{
            label: "Nuevos este mes",
            value: "5",
            color: "text-[#166099]",
          }}
        />

        {/* Cotizaciones Pendientes con Timer */}
        <KPICard
          title="Pendientes Aprobación"
          value="4"
          icon={Timer}
          iconColor="text-[#cc131c]"
          iconBgColor="bg-red-50"
          alert={true}
          borderColor="border-red-200"
          footer={{
            label: "Límite 24 horas",
            value: "Urgente",
            color: "text-[#cc131c]",
          }}
        />

        {/* Recaudos del Mes */}
        <KPICard
          title="Recaudos del Mes"
          value="$12.8M"
          icon={DollarSign}
          iconColor="text-green-600"
          iconBgColor="bg-green-50"
          trend="up"
          trendValue="+18%"
          footer={{
            label: "Meta mensual",
            value: "85%",
            color: "text-green-600",
          }}
        />

        {/* Comisiones Generadas */}
        <KPICard
          title="Comisiones Generadas"
          value="$1.2M"
          icon={TrendingUp}
          iconColor="text-amber-600"
          iconBgColor="bg-amber-50"
          trend="up"
          trendValue="+24%"
          footer={{
            label: "Pendiente pago",
            value: "$850K",
            color: "text-amber-600",
          }}
        />
      </div>

      {/* Cotizaciones Disponibles para Tomar */}
      <AlertCard
        title="8 Cotizaciones Disponibles"
        description="Esperando ser asignadas • Tiempo promedio: 6h 15min"
        icon={ClipboardList}
        iconColor="text-[#166099]"
        iconBgColor="bg-white"
        buttonText="Ver y Tomar Cotizaciones"
        buttonAction={() => router.push("/dashboard/quotations")}
        buttonColor="bg-[#166099] hover:bg-[#125080]"
        borderColor="border-blue-300"
        stats={[
          { label: "Urgentes (>18h)", value: "3", color: "text-[#cc131c]" },
          { label: "Moderadas (6-18h)", value: "3", color: "text-amber-600" },
          { label: "Recientes (<6h)", value: "2", color: "text-green-600" },
        ]}
      />
    </>
  );
}
