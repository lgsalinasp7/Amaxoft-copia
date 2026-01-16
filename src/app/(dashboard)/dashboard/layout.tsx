"use client";

import { useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import DashboardSidebar from "@/components/dashboard/layout/DashboardSidebar";
import DashboardHeader from "@/components/dashboard/layout/DashboardHeader";
import { Loader2, Menu, X } from "lucide-react";
import { UserRole } from "@/types/auth-extended";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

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

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuthStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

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

  const userName = user.name || user.email || "Usuario";
  const userRole = user.role as unknown as UserRole;
  const roleName = getRoleName(userRole);

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 font-sans">
      {/* ========== MOBILE HEADER (Solo visible en mobile/tablet) ========== */}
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

      {/* ========== DESKTOP: Header Unificado (Solo visible en desktop) ========== */}
      <div className="hidden lg:block">
        <DashboardHeader
          roleName={roleName}
          userName={userName}
          userRole={userRole}
          userCode={user.customId}
        />
      </div>

      {/* ========== MOBILE: Sidebar Overlay ========== */}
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
                userRole={userRole}
                userName={userName}
                userAvatar={user.profilePhoto || user.image || undefined}
                variant="mobile"
                onClose={toggleMobileMenu}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ========== MAIN CONTENT AREA ========== */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 lg:flex-shrink-0 border-r border-gray-200 bg-white">
          <DashboardSidebar
            userRole={userRole}
            userName={userName}
            userAvatar={user.profilePhoto || user.image || undefined}
            variant="desktop"
          />
        </aside>

        {/* Contenido principal */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {/* Mobile Header (título + acciones) - Solo visible en mobile */}
          <div className="lg:hidden">
            <DashboardHeader
              roleName={roleName}
              userName={userName}
              userRole={userRole}
              userCode={user.customId}
            />
          </div>

          {/* Content */}
          <div className="flex-1 w-full max-w-7xl mx-auto">
            <div className="py-4 md:py-6 px-4 md:px-6 lg:px-8">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
