'use client';

import { useAuthStore } from '@/stores/auth-store';
import AmaxoftDashboard from '@/components/dashboard/AmaxoftDashboard';
import { Loader2 } from 'lucide-react';
import { UserRole } from '@/types/auth-extended';

export default function DashboardPage() {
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

  const userName = user.name || user.email || 'Usuario';
  // Convertir el rol del usuario al tipo UserRole del dashboard
  const userRole = user.role as unknown as UserRole;

  return (
    <AmaxoftDashboard
      role={userRole}
      userName={userName}
    />
  );
}
