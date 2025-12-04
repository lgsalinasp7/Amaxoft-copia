"use client";

import { useAuthStore } from "@/stores/auth-store";
import { UserRole } from "@/types/auth-extended";
import ClientDashboardCards from "@/components/dashboard/cards/ClientDashboardCards";
import AsesorDashboardCards from "@/components/dashboard/cards/AsesorDashboardCards";
import AdminDashboardCards from "@/components/dashboard/cards/AdminDashboardCards";
import CEODashboardCards from "@/components/dashboard/cards/CEODashboardCards";
import { mapUserRoleToDashboardRole } from "@/components/dashboard/hooks/useDashboardStats";

export default function DashboardPage() {
  const { user } = useAuthStore();

  if (!user) {
    return null;
  }

  const userRole = user.role as unknown as UserRole;
  const dashboardRole = mapUserRoleToDashboardRole(userRole);

  const renderDashboardCards = () => {
    switch (dashboardRole) {
      case "USST":
      case "USPR":
      case "USPL":
        return <ClientDashboardCards />;
      case "ASIN":
      case "ASEX":
        return <AsesorDashboardCards />;
      case "CEO":
        return <CEODashboardCards />;
      case "ADM1":
      case "ADM2":
      default:
        return <AdminDashboardCards />;
    }
  };

  return <div>{renderDashboardCards()}</div>;
}
