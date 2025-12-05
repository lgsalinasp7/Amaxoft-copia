"use client";

import { useAuthStore } from "@/stores/auth-store";
import DashboardSidebar from "@/components/dashboard/layout/DashboardSidebar";
import DashboardHeader from "@/components/dashboard/layout/DashboardHeader";
import { Loader2 } from "lucide-react";
import { UserRole } from "@/types/auth-extended";
import { useViewport } from "@/hooks/useViewport";
import { useEffect } from "react";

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
  const viewport = useViewport();

  // Actualizar variables CSS dinámicamente basado en viewport
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--sidebar-width", `${viewport.sidebarWidth}px`);
    root.style.setProperty("--container-max-width", `${viewport.containerMaxWidth}px`);
    root.style.setProperty("--base-font-size", `${viewport.baseFontSize}px`);
    root.style.setProperty("--spacing-unit", `${viewport.spacingUnit}px`);
  }, [viewport]);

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 w-full font-sans">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <DashboardSidebar
          userRole={userRole}
          userName={userName}
          userAvatar={user.profilePhoto || user.image || undefined}
        />

        {/* Main Content */}
        <main
          className="flex-1 overflow-y-auto w-full"
          style={{
            marginLeft: viewport.isDesktop ? `var(--sidebar-width)` : "0",
            maxWidth: viewport.isDesktop ? `calc(100% - var(--sidebar-width))` : "100%",
          }}
        >
          {/* Header - Se extiende hasta el borde derecho */}
          <DashboardHeader roleName={roleName} />

          {/* Content - Con maxWidth limitado */}
          <div
            className="w-full"
            style={{
              maxWidth: `${viewport.containerMaxWidth}px`,
            }}
          >
            <div
              className="fluid-padding-y"
              style={{
                paddingLeft: "clamp(0.75rem, 1.5vw, 1.25rem)",
                paddingRight: "clamp(1rem, 3vw, 2rem)",
              }}
            >
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
