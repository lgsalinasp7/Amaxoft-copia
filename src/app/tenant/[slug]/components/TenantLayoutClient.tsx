"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TenantSidebar } from "./TenantSidebar";
import { TenantHeader } from "./TenantHeader";
import Image from "next/image";
import { useTenantSession } from "@/hooks/useTenantSession";

interface TenantLayoutClientProps {
  tenant: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    appType?: string;
  };
  productName?: string; // Nombre del producto (ej: "Gestión Empresarial ADM")
  appType?: string; // Tipo de aplicación (ej: "gestion-adm", "reservas", "pos")
  children: React.ReactNode;
}

export function TenantLayoutClient({
  tenant,
  productName = "Gestión Empresarial ADM",
  appType = "gestion-adm",
  children,
}: TenantLayoutClientProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Obtener sesión del tenant UNA sola vez para todo el layout
  const { user: sessionUser, userRole, isLoading: sessionLoading } = useTenantSession();

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Separar el nombre del producto para estilizado
  const productWords = productName.split(" ");
  const productLastWord = productWords.pop() || "";
  const productFirstWords = productWords.join(" ");

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 font-sans">
      {/* ========== MOBILE HEADER (Solo visible en mobile/tablet) ========== */}
      <div className="lg:hidden flex items-center justify-between bg-white border-b border-gray-200 px-4 py-3 z-50 shadow-sm">
        {/* Logo Amaxoft + Nombre del Producto en mobile */}
        <div className="flex items-center gap-2">
          <Image
            src="/amasoftLogoRec.svg"
            alt="Amaxoft"
            width={70}
            height={22}
            className="h-5 w-auto object-contain opacity-60"
            priority
          />
          <div className="h-4 w-px bg-gray-300" />
          <div className="flex flex-col leading-none">
            <span className="text-[10px] text-[#166099] font-semibold uppercase tracking-wide">
              {productFirstWords}
            </span>
            <span className="text-sm font-bold text-gray-900">{productLastWord}</span>
          </div>
        </div>

        {/* Hamburger button */}
        <button
          onClick={toggleMobileMenu}
          className="p-2.5 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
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
        <TenantHeader
          tenant={tenant}
          productName={productName}
          sessionUser={sessionUser}
          userRole={userRole}
          sessionLoading={sessionLoading}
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
              <TenantSidebar
                tenant={tenant}
                productName={productName}
                appType={appType}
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
          <TenantSidebar
            tenant={tenant}
            productName={productName}
            appType={appType}
            variant="desktop"
          />
        </aside>

        {/* Contenido principal */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {/* Mobile Header (título + acciones) - Solo visible en mobile */}
          <div className="lg:hidden">
            <TenantHeader
              tenant={tenant}
              productName={productName}
              sessionUser={sessionUser}
              userRole={userRole}
              sessionLoading={sessionLoading}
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
