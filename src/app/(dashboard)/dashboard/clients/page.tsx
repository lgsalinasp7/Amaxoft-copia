"use client";

import { useAuthStore } from "@/stores/auth-store";
import ClientsPage from "@/components/dashboard/clients/ClientsPage";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";

export default function DashboardClientsPage() {
  const { user, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  if (!user) {
    return null;
  }

  return <ClientsPage userRole={user.role} userId={user.id} />;
}
