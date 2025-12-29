"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { TenantSidebar } from "./TenantSidebar";
import { TenantHeader } from "./TenantHeader";

interface TenantLayoutClientProps {
  tenant: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
  };
  children: React.ReactNode;
}

export function TenantLayoutClient({ tenant, children }: TenantLayoutClientProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full overflow-hidden bg-gray-50">
      {/* Header movil con hamburguesa a la DERECHA - Solo visible en mobile/tablet */}
      <div className="lg:hidden flex items-center justify-between bg-white border-b border-gray-200 px-4 py-3 z-50 shadow-sm">
        {/* Logo o nombre del tenant */}
        {tenant.logoUrl ? (
          <img
            src={tenant.logoUrl}
            alt={tenant.name}
            className="h-9 w-auto object-contain"
          />
        ) : (
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-semibold">
              {tenant.name.charAt(0)}
            </div>
            <span className="font-semibold text-gray-900 truncate max-w-[150px]">
              {tenant.name}
            </span>
          </div>
        )}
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
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:flex-shrink-0">
        <TenantSidebar tenant={tenant} variant="desktop" />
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
              <TenantSidebar
                tenant={tenant}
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
        <TenantHeader tenant={tenant} />

        {/* Contenido de la pagina */}
        <div className="flex-1 w-full max-w-7xl mx-auto">
          <div className="py-4 md:py-6 px-4 md:px-6">{children}</div>
        </div>
      </main>
    </div>
  );
}
