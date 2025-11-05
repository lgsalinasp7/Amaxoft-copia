'use client';

import React from 'react';
import { UserRole } from '@/types/auth-extended';
import DashboardSidebar from './layout/DashboardSidebar';
import DashboardHeader from './layout/DashboardHeader';
import ClientDashboardCards from './cards/ClientDashboardCards';
import AsesorDashboardCards from './cards/AsesorDashboardCards';
import AdminDashboardCards from './cards/AdminDashboardCards';
import CEODashboardCards from './cards/CEODashboardCards';
import { mapUserRoleToDashboardRole } from './hooks/useDashboardStats';

export interface AmaxoftDashboardProps {
  role: UserRole;
  userName: string;
  userAvatar?: string;
}

const getRoleName = (role: UserRole): string => {
  const roleNames: Record<UserRole, string> = {
    USST: 'Cliente',
    USPR: 'Cliente Premium',
    USPL: 'Cliente Platinum',
    ASIN: 'Asesor Interno',
    ASEX: 'Asesor Externo',
    ADM1: 'Administrador',
    ADM2: 'Administrador Senior',
    CEO1: 'CEO',
    CEO2: 'CEO',
    CEO3: 'CEO',
    CEOM: 'CEO Master'
  };
  return roleNames[role] || 'Usuario';
};

export default function AmaxoftDashboard({
  role,
  userName,
  userAvatar
}: AmaxoftDashboardProps) {
  const dashboardRole = mapUserRoleToDashboardRole(role);
  const roleName = getRoleName(role);

  const renderDashboardCards = () => {
    switch (dashboardRole) {
      case 'USST':
      case 'USPR':
      case 'USPL':
        return <ClientDashboardCards />;
      case 'ASIN':
      case 'ASEX':
        return <AsesorDashboardCards />;
      case 'CEO':
        return <CEODashboardCards />;
      case 'ADM1':
      case 'ADM2':
      default:
        return <AdminDashboardCards />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 w-full flex justify-center font-sans">
      <div className="w-full max-w-[1440px] mx-auto">
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <DashboardSidebar 
            userRole={role}
            userName={userName}
            userAvatar={userAvatar}
          />

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto w-full">
            {/* Header */}
            <DashboardHeader roleName={roleName} />

            {/* Content */}
            <div className="p-4 md:p-6 lg:p-8">
              {renderDashboardCards()}

              {/* Gráficos y tablas adicionales podrían ir aquí */}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

