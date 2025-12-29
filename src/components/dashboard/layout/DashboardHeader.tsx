"use client";

import React from "react";
import { Clock, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  roleName: string;
}

export default function DashboardHeader({ roleName }: DashboardHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm w-full">
      <div className="w-full max-w-7xl mx-auto">
        <div className="px-4 md:px-6 lg:px-8 py-4 md:py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Titulo y descripcion */}
            <div>
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-1">
                Dashboard {roleName}
              </h1>
              <p className="text-sm md:text-base text-gray-600">
                Vista general de tu actividad en Amaxoft
              </p>
            </div>

            {/* Acciones */}
            <div className="flex items-center gap-2 md:gap-3 flex-wrap w-full sm:w-auto">
              <button className="text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors px-3 py-2">
                <Clock className="h-4 w-4 flex-shrink-0" />
                <span className="hidden sm:inline">Ultimos 30 dias</span>
                <span className="sm:hidden">30 dias</span>
                <ChevronDown className="h-3 w-3" />
              </button>
              <Button className="text-sm text-white bg-gradient-to-r from-[#166099] to-[#3698d0] rounded-lg hover:shadow-lg transition-shadow font-semibold px-3 py-2">
                <span className="hidden sm:inline">Exportar Reporte</span>
                <span className="sm:hidden">Exportar</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
