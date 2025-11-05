'use client';

import React from 'react';
import { Clock, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DashboardHeaderProps {
  roleName: string;
}

export default function DashboardHeader({ roleName }: DashboardHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
      <div className="px-4 md:px-6 lg:px-8 py-4 md:py-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">
              Dashboard {roleName}
            </h1>
            <p className="text-sm text-gray-600">
              Vista general de tu actividad en Amaxoft
            </p>
          </div>
          <div className="flex items-center gap-2 md:gap-3 flex-wrap">
            <button className="px-3 md:px-4 py-2 md:py-2.5 text-xs md:text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors">
              <Clock className="w-3 h-3 md:w-4 md:h-4" />
              <span className="hidden sm:inline">Últimos 30 días</span>
              <span className="sm:hidden">30 días</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            <Button
              className="px-4 md:px-5 py-2 md:py-2.5 text-xs md:text-sm text-white bg-gradient-to-r from-[#166099] to-[#3698d0] rounded-lg hover:shadow-lg transition-shadow font-semibold"
            >
              <span className="hidden sm:inline">Exportar Reporte</span>
              <span className="sm:hidden">Exportar</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

