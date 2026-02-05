"use client";

import { useAuthStore } from "@/stores/auth-store";
import { useShallow } from "zustand/react/shallow";
import QuotationsPage from "@/components/dashboard/quotations/QuotationsPage";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";

export default function DashboardQuotationsPage() {
  const { user, isLoading } = useAuthStore(
    useShallow((state) => ({ user: state.user, isLoading: state.isLoading }))
  );

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  if (!user) {
    return null;
  }

  return <QuotationsPage userRole={user.role} userId={user.id} />;
}
