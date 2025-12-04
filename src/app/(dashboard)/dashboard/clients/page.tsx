"use client";

import { useAuthStore } from "@/stores/auth-store";
import ClientsPage from "@/components/dashboard/clients/ClientsPage";

export default function DashboardClientsPage() {
  const { user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#166099]"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <ClientsPage userRole={user.role} userId={user.id} />;
}

