"use client";

import { useAuthStore } from "@/stores/auth-store";
import DashboardSidebar from "@/components/dashboard/layout/DashboardSidebar";
import DashboardHeader from "@/components/dashboard/layout/DashboardHeader";
import { Loader2 } from "lucide-react";
import { UserRole } from "@/types/auth-extended";

const getRoleName = (role: UserRole): string => {
  const roleNames: Record<UserRole, string> = {
    USST: "Cliente",
    USPR: "Cliente Premium",
    USPL: "Cliente Platinum",
    USSS: "Cliente Servicios",
    ASIN: "Asesor Interno",
    ASEX: "Asesor Externo",
    ADM1: "Administrador",
    ADM2: "Administrador Senior",
    CEO1: "CEO",
    CEO2: "CEO",
    CEO3: "CEO",
    CEOM: "CEO Master",
  };
  return roleNames[role] || "Usuario";
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const userName = user.name || user.email || "Usuario";
  const userRole = user.role as unknown as UserRole;
  const roleName = getRoleName(userRole);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 w-full flex justify-center font-sans">
      <div className="w-full max-w-[1440px] mx-auto">
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <DashboardSidebar
            userRole={userRole}
            userName={userName}
            userAvatar={user.profilePhoto || user.image || undefined}
          />

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto w-full lg:ml-64">
            {/* Header */}
            <DashboardHeader roleName={roleName} />

            {/* Content */}
            <div className="p-4 md:p-6 lg:p-8">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
