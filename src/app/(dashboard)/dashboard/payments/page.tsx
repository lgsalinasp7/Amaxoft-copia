"use client";

import { useAuthStore } from "@/stores/auth-store";
import { useShallow } from "zustand/react/shallow";
import PaymentsManagementPage from "@/components/dashboard/payments/PaymentsManagementPage";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";

export default function DashboardPaymentsPage() {
  const { user, isLoading } = useAuthStore(
    useShallow((state) => ({ user: state.user, isLoading: state.isLoading }))
  );

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  if (!user) {
    return null;
  }

  return <PaymentsManagementPage userRole={user.role} userId={user.id} />;
}
