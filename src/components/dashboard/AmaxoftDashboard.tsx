"use client";

import React, { useState } from "react";
import { UserRole } from "@/types/auth-extended";
import DashboardSidebar from "./layout/DashboardSidebar";
import DashboardHeader from "./layout/DashboardHeader";
import ClientDashboardCards from "./cards/ClientDashboardCards";
import AsesorDashboardCards from "./cards/AsesorDashboardCards";
import AdminDashboardCards from "./cards/AdminDashboardCards";
import CEODashboardCards from "./cards/CEODashboardCards";
import { mapUserRoleToDashboardRole } from "./hooks/useDashboardStats";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

export interface AmaxoftDashboardProps {
  role: UserRole;
  userName: string;
  userAvatar?: string;
  userCode?: string;
}

const getRoleName = (role: UserRole): string => {
  const roleNames: Record<UserRole, string> = {
    USST: "Cliente",
    USPR: "Cliente Premium",
    USPL: "Cliente Platinum",
    USSS: "Cliente Servicios",
    ASIN: "Asesor Interno",
    ASEX: "Asesor Externo",
    ADM1: "Administrador",
    ADM2: "Administrador Senior",
    CEO1: "CEO",
    CEO2: "CEO",
    CEO3: "CEO",
    CEOM: "CEO Master",
  };
  return roleNames[role] || "Usuario";
};

export default function AmaxoftDashboard({
  role,
  userName,
  userAvatar,
  userCode,
}: AmaxoftDashboardProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dashboardRole = mapUserRoleToDashboardRole(role);
  const roleName = getRoleName(role);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const renderDashboardCards = () => {
    switch (dashboardRole) {
      case "USST":
      case "USPR":
      case "USPL":
        return <ClientDashboardCards />;
      case "ASIN":
      case "ASEX":
        return <AsesorDashboardCards />;
      case "CEO":
        return <CEODashboardCards />;
      case "ADM1":
      case "ADM2":
      default:
        return <AdminDashboardCards />;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 font-sans">
      {/* Header movil con hamburguesa a la DERECHA - Solo visible en mobile/tablet */}
      <div className="lg:hidden flex items-center justify-between bg-white border-b border-gray-200 px-4 py-3 z-50 shadow-sm">
        <Image
          src="/amasoftLogoRec.svg"
          alt="Amaxoft Logo"
          width={120}
          height={40}
          className="h-9 w-auto object-contain"
          priority
        />
        <button
          onClick={toggleMobileMenu}
          className="p-2.5 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label={isMobileMenuOpen ? "Cerrar menu" : "Abrir menu"}
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6 text-gray-700" />
          ) : (
            <Menu className="w-6 h-6 text-gray-700" />
          )}
        </button>
      </div>

      {/* Sidebar Desktop - Oculto en mobile, siempre visible en desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 lg:flex-shrink-0">
        <DashboardSidebar
          userRole={role}
          userName={userName}
          userAvatar={userAvatar}
          variant="desktop"
        />
      </aside>

      {/* Sidebar Movil como Overlay con animacion */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
              onClick={toggleMobileMenu}
            />

            {/* Mobile Sidebar */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-72 bg-white z-50 flex flex-col shadow-2xl lg:hidden"
            >
              <DashboardSidebar
                userRole={role}
                userName={userName}
                userAvatar={userAvatar}
                variant="mobile"
                onClose={toggleMobileMenu}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Contenido principal */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Header */}
        <DashboardHeader
          roleName={roleName}
          userName={userName}
          userRole={role}
          userCode={userCode}
        />

        {/* Content */}
        <div className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{renderDashboardCards()}</div>
        </div>
      </main>
    </div>
  );
}
