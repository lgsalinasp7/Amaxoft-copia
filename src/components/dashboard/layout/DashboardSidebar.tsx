"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  Users,
  CreditCard,
  Package,
  Briefcase,
  FileText,
  FolderOpen,
  MessageSquare,
  Settings,
  ChevronDown,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import Image from "next/image";
import { UserRole } from "@/types/auth-extended";
import { useAuthStore } from "@/stores/auth-store";

interface DashboardSidebarProps {
  userRole: UserRole;
  userName: string;
  userAvatar?: string;
}

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const sidebarItems: SidebarItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: BarChart3,
    roles: ["USST", "USPR", "USPL", "ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Membresías",
    href: "/dashboard/memberships",
    icon: Users,
    roles: ["USST", "USPR", "USPL", "ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Cotizaciones",
    href: "/dashboard/quotations",
    icon: FileText,
    roles: ["USST", "USPR", "USPL", "ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Pagos",
    href: "/dashboard/payments",
    icon: CreditCard,
    roles: ["USST", "USPR", "USPL", "ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Proyectos",
    href: "/dashboard/projects",
    icon: FolderOpen,
    roles: ["USST", "USPR", "USPL", "ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Productos",
    href: "/dashboard/products",
    icon: Package,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Clientes",
    href: "/dashboard/clients",
    icon: Users,
    roles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Configuración",
    href: "/dashboard/settings",
    icon: Settings,
    roles: ["USST", "USPR", "USPL", "ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
];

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

export default function DashboardSidebar({
  userRole,
  userName,
  userAvatar,
}: DashboardSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { logout } = useAuthStore();
  const userMenuRef = useRef<HTMLDivElement>(null);

  const filteredItems = sidebarItems.filter((item) => item.roles.includes(userRole));

  const isActive = (href: string) => {
    if (!pathname) return false;
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    await logout();
    setIsMobileOpen(false);
    setIsUserMenuOpen(false);
    // Redirigir a landing page después del logout
    router.push("/");
  };

  // Cerrar dropdown al hacer clic fuera
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
      setIsUserMenuOpen(false);
    }
  }, []);

  // Event listener para cerrar dropdown al hacer clic fuera
  useEffect(() => {
    if (isUserMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isUserMenuOpen, handleClickOutside]);

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-white p-2 rounded-md shadow-md hover:bg-gray-50 transition-colors"
        aria-label="Toggle menu"
      >
        {isMobileOpen ? (
          <X className="h-6 w-6 text-gray-700" />
        ) : (
          <Menu className="h-6 w-6 text-gray-700" />
        )}
      </button>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col 
        shadow-lg lg:shadow-sm h-screen transform transition-transform duration-300 ease-in-out
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
      >
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-center">
            <Image
              src="/amasoftLogoRec.svg"
              alt="Amaxoft Logo"
              width={160}
              height={60}
              className="object-contain"
              style={{ height: "auto" }}
              priority
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-1">
            {filteredItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    router.push(item.href);
                    setIsMobileOpen(false);
                  }}
                  className={`
                    w-full px-4 py-3 text-left text-sm rounded-lg flex items-center gap-3 font-medium 
                    transition-all duration-200
                    ${
                      active
                        ? "bg-gradient-to-r from-[#166099] to-[#3698d0] text-white shadow-sm"
                        : "text-gray-700 hover:bg-gray-50"
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* User info with dropdown */}
        <div className="p-4 border-t border-gray-200" ref={userMenuRef}>
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#166099] to-[#3698d0] flex items-center justify-center text-white text-sm font-bold shadow-sm">
              {initials}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="text-sm font-semibold text-gray-900 truncate">{userName}</div>
              <div className="text-xs text-[#166099] font-medium">{getRoleName(userRole)}</div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                isUserMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Dropdown menu */}
          <AnimatePresence>
            {isUserMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="mt-2 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden"
              >
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-3 text-left text-sm flex items-center gap-3 font-medium text-red-600 hover:bg-red-50 transition-all duration-200"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Cerrar sesión</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>
    </>
  );
}
