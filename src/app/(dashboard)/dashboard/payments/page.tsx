"use client";

import { useAuthStore } from "@/stores/auth-store";
import PaymentsManagementPage from "@/components/dashboard/payments/PaymentsManagementPage";

export default function DashboardPaymentsPage() {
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

  return <PaymentsManagementPage userRole={user.role} userId={user.id} />;
}

