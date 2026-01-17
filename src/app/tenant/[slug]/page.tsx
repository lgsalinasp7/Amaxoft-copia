/**
 * Dashboard Principal del Tenant
 *
 * Muestra el dashboard principal según el appType del tenant.
 * - gestion-adm: Dashboard de Órdenes de Trabajo
 * - adm-reservas: Dashboard Analítico de Reservas
 */

"use client";

import React from "react";
import { useTenant } from "@/shared/components/TenantProvider";

// Dashboards por appType
import GestionAdmDashboard from "./dashboards/GestionAdmDashboard";
import AdmReservasDashboard from "./dashboards/AdmReservasDashboard";

const dashboardsByAppType: Record<string, React.ComponentType> = {
  "gestion-adm": GestionAdmDashboard,
  "adm-reservas": AdmReservasDashboard,
};

export default function TenantDashboardPage() {
  const { appType } = useTenant();
  
  const DashboardComponent = dashboardsByAppType[appType] || GestionAdmDashboard;

  return <DashboardComponent />;
}
