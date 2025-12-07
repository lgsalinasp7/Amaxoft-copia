"use client";

import React from "react";
import { Clock, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  roleName: string;
}

export default function DashboardHeader({ roleName }: DashboardHeaderProps) {
  return (
    <header
      className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm w-full"
      style={{ margin: 0, padding: 0 }}
    >
      <div className="w-full flex" style={{ margin: 0, padding: 0 }}>
        <div
          className="flex-1"
          style={{ maxWidth: "var(--container-max-width, 1600px)", margin: "0 auto", padding: 0 }}
        >
          <div
            style={{
              paddingTop: "clamp(1rem, 3vw, 2rem)",
              paddingBottom: "clamp(1rem, 3vw, 2rem)",
              paddingLeft: "clamp(0.75rem, 1.5vw, 1.25rem)",
              paddingRight: "clamp(1rem, 3vw, 2rem)",
              margin: 0,
            }}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between fluid-gap">
              <div>
                <h1 className="fluid-title-lg font-bold text-gray-900 mb-1">
                  Dashboard {roleName}
                </h1>
                <p className="fluid-text-sm text-gray-600">
                  Vista general de tu actividad en Amaxoft
                </p>
              </div>
              <div className="flex items-center fluid-gap flex-wrap">
                <button className="fluid-text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center fluid-gap-sm transition-colors fluid-padding-sm">
                  <Clock
                    className="flex-shrink-0"
                    style={{
                      width: "clamp(0.75rem, 1.5vw, 1rem)",
                      height: "clamp(0.75rem, 1.5vw, 1rem)",
                    }}
                  />
                  <span className="hidden sm:inline">Últimos 30 días</span>
                  <span className="sm:hidden">30 días</span>
                  <ChevronDown
                    style={{
                      width: "clamp(0.75rem, 1vw, 0.875rem)",
                      height: "clamp(0.75rem, 1vw, 0.875rem)",
                    }}
                  />
                </button>
                <Button className="fluid-text-sm text-white bg-gradient-to-r from-[#166099] to-[#3698d0] rounded-lg hover:shadow-lg transition-shadow font-semibold fluid-padding-sm">
                  <span className="hidden sm:inline">Exportar Reporte</span>
                  <span className="sm:hidden">Exportar</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
        <div
          className="flex-shrink-0 bg-white"
          style={{ minWidth: "clamp(1rem, 3vw, 2rem)" }}
        ></div>
      </div>
    </header>
  );
}
