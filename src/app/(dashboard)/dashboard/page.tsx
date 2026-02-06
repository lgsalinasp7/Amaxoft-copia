"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { useAuthStore } from "@/stores/auth-store";
import { UserRole } from "@/types/auth-extended";
import { mapUserRoleToDashboardRole } from "@/components/dashboard/hooks/useDashboardStats";

// Dynamic imports con loading states para code splitting
const DashboardComponents = {
  CLIENT: dynamic(() => import("@/components/dashboard/cards/ClientDashboardCards"), {
    loading: () => <DashboardSkeleton />,
  }),
  ADVISOR: dynamic(() => import("@/components/dashboard/cards/AsesorDashboardCards"), {
    loading: () => <DashboardSkeleton />,
  }),
  ADMIN: dynamic(() => import("@/components/dashboard/cards/AdminDashboardCards"), {
    loading: () => <DashboardSkeleton />,
  }),
  CEO: dynamic(() => import("@/components/dashboard/cards/CEODashboardCards"), {
    loading: () => <DashboardSkeleton />,
  }),
};

// Skeleton de carga para el dashboard
function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-gray-200 rounded-lg" />
        ))}
      </div>
      <div className="h-64 bg-gray-200 rounded-lg" />
    </div>
  );
}

function getDashboardComponent(role: string) {
  if (["USST", "USPR", "USPL"].includes(role)) return DashboardComponents.CLIENT;
  if (["ASIN", "ASEX"].includes(role)) return DashboardComponents.ADVISOR;
  if (["ADM1", "ADM2"].includes(role)) return DashboardComponents.ADMIN;
  if (["CEO1", "CEO2", "CEO3", "CEOM"].includes(role)) return DashboardComponents.CEO;
  return DashboardComponents.CLIENT;
}

export default function DashboardPage() {
  const { user } = useAuthStore();

  if (!user) {
    return <DashboardSkeleton />;
  }

  const userRole = user.role as unknown as UserRole;
  const dashboardRole = mapUserRoleToDashboardRole(userRole);
  const DashboardContent = getDashboardComponent(userRole);

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <div>
        <DashboardContent />
      </div>
    </Suspense>
  );
}
