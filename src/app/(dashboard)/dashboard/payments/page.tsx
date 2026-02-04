"use client";

import { useAuthStore } from "@/stores/auth-store";
import PaymentsManagementPage from "@/components/dashboard/payments/PaymentsManagementPage";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";

export default function DashboardPaymentsPage() {
  const { user, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  if (!user) {
    return null;
  }

  return <PaymentsManagementPage userRole={user.role} userId={user.id} />;
}
