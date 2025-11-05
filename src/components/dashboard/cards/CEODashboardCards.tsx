"use client";

import React from "react";
import { DollarSign, TrendingUp, Users, Target, AlertCircle, CheckCircle } from "lucide-react";
import KPICard from "../shared/KPICard";
import AlertCard from "../shared/AlertCard";
import { useRouter } from "next/navigation";

export default function CEODashboardCards() {
  const router = useRouter();

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        {/* Ingresos Totales */}
        <KPICard
          title="Ingresos Totales (Mes)"
          value="$142.8M"
          icon={DollarSign}
          gradient={true}
          gradientColors={{
            from: "from-blue-500",
            to: "to-blue-700",
          }}
          trend="up"
          trendValue="+28%"
          footer={{
            label: "vs. mes anterior",
            value: "+$31.2M",
          }}
        />

        {/* Crecimiento */}
        <KPICard
          title="Crecimiento MoM"
          value="+28%"
          icon={TrendingUp}
          gradient={true}
          gradientColors={{
            from: "from-green-500",
            to: "to-green-700",
          }}
          trend="up"
          trendValue="Positivo"
          footer={{
            label: "Proyección anual",
            value: "+245%",
          }}
        />

        {/* Usuarios Totales */}
        <KPICard
          title="Usuarios Activos"
          value="1,247"
          icon={Users}
          gradient={true}
          gradientColors={{
            from: "from-purple-500",
            to: "to-purple-700",
          }}
          trend="up"
          trendValue="+15%"
          footer={{
            label: "Tasa retención",
            value: "92%",
          }}
        />

        {/* Tasa de Conversión */}
        <KPICard
          title="Tasa de Conversión"
          value="68%"
          icon={Target}
          gradient={true}
          gradientColors={{
            from: "from-amber-500",
            to: "to-amber-700",
          }}
          trend="up"
          trendValue="+5%"
          footer={{
            label: "Meta trimestral",
            value: "70%",
          }}
        />
      </div>

      {/* Autorizaciones Pendientes - Alerta Crítica */}
      <AlertCard
        title="7 Autorizaciones Pendientes"
        description="Requieren tu aprobación inmediata"
        icon={AlertCircle}
        iconColor="text-[#cc131c]"
        iconBgColor="bg-red-50"
        buttonText="Revisar Autorizaciones"
        buttonAction={() => router.push("/dashboard/authorizations")}
        buttonColor="bg-[#cc131c] hover:bg-[#b01118]"
        borderColor="border-red-300"
        stats={[
          { label: "Cambios de Membresía", value: "3", color: "text-[#166099]" },
          { label: "Códigos de Descuento", value: "2", color: "text-purple-600" },
          { label: "Reapertura Cotizaciones", value: "1", color: "text-amber-600" },
          { label: "Otras Autorizaciones", value: "1", color: "text-gray-600" },
        ]}
      />
    </>
  );
}
