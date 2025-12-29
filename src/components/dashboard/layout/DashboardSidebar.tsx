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
  Building2,
  Image as ImageIcon,
  Settings,
  ChevronDown,
  X,
  LogOut,
} from "lucide-react";
import Image from "next/image";
import { UserRole } from "@/types/auth-extended";
import { useAuthStore } from "@/stores/auth-store";
import { cn } from "@/lib/utils";

interface DashboardSidebarProps {
  userRole: UserRole;
  userName: string;
  userAvatar?: string;
  variant?: "desktop" | "mobile";
  onClose?: () => void;
}

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  subItems?: SidebarItem[];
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
    roles: ["USST", "USPR", "USPL"],
  },
  {
    name: "Cotizaciones",
    href: "/dashboard/quotations",
    icon: FileText,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Pagos",
    href: "/dashboard/payments",
    icon: CreditCard,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Proyectos",
    href: "/dashboard/projects",
    icon: FolderOpen,
    roles: ["USST", "USPR", "USPL", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Productos",
    href: "/dashboard/products",
    icon: Package,
    roles: ["USST", "USPR", "USPL"],
  },
  {
    name: "Clientes",
    href: "/dashboard/clients",
    icon: Users,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Empresas",
    href: "/dashboard/empresas",
    icon: Building2,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
  },
  {
    name: "Configuracion",
    href: "/dashboard/settings",
    icon: Settings,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    subItems: [
      {
        name: "Publicidades",
        href: "/dashboard/settings/advertisements",
        icon: ImageIcon,
        roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
      },
      {
        name: "Membresías",
        href: "/dashboard/settings/memberships",
        icon: Users,
        roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
      },
      {
        name: "Productos",
        href: "/dashboard/settings/products",
        icon: Package,
        roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
      },
      {
        name: "Servicios",
        href: "/dashboard/settings/services",
        icon: Briefcase,
        roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
      },
    ],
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
  variant = "desktop",
  onClose,
}: DashboardSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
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

  const toggleSubmenu = (itemName: string) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemName)) {
        newSet.delete(itemName);
      } else {
        newSet.add(itemName);
      }
      return newSet;
    });
  };

  // Auto-expand configuracion si estamos en una ruta de settings
  React.useEffect(() => {
    if (pathname?.startsWith("/dashboard/settings")) {
      setExpandedItems((prev) => new Set(prev).add("Configuracion"));
    }
  }, [pathname]);

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    await logout();
    onClose?.();
    setIsUserMenuOpen(false);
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

  // Cerrar sidebar en mobile cuando se navega
  const handleNavigation = (href: string) => {
    router.push(href);
    if (variant === "mobile") {
      onClose?.();
    }
  };

  const isMobile = variant === "mobile";

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Header del sidebar */}
      <div className="flex items-center justify-between border-b border-gray-200 p-4">
        {/* Logo */}
        <div className="flex items-center justify-center flex-1">
          <Image
            src="/amasoftLogoRec.svg"
            alt="Amaxoft Logo"
            width={140}
            height={50}
            className="object-contain h-auto max-w-[140px]"
            priority
          />
        </div>
        {/* Boton cerrar solo en mobile */}
        {isMobile && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Cerrar menu"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3">
        <div className="space-y-1">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const isExpanded = expandedItems.has(item.name);
            const filteredSubItems = hasSubItems
              ? item.subItems!.filter((subItem) => subItem.roles.includes(userRole))
              : [];

            return (
              <div key={item.name}>
                <button
                  onClick={() => {
                    if (hasSubItems) {
                      toggleSubmenu(item.name);
                    } else {
                      handleNavigation(item.href);
                    }
                  }}
                  className={cn(
                    "w-full text-left rounded-lg flex items-center font-medium",
                    "transition-all duration-200 px-3 py-2.5 gap-3 text-sm",
                    active
                      ? "bg-gradient-to-r from-[#166099] to-[#3698d0] text-white shadow-sm"
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <span className="flex-1 truncate">{item.name}</span>
                  {hasSubItems && (
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        isExpanded && "rotate-180"
                      )}
                    />
                  )}
                </button>
                {hasSubItems && isExpanded && (
                  <AnimatePresence>
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 pl-3"
                    >
                      {filteredSubItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const subActive = isActive(subItem.href);
                        return (
                          <button
                            key={subItem.name}
                            onClick={() => handleNavigation(subItem.href)}
                            className={cn(
                              "w-full text-left rounded-lg flex items-center font-medium",
                              "transition-all duration-200 px-3 py-2 gap-2.5 text-sm",
                              subActive
                                ? "bg-gradient-to-r from-[#166099] to-[#3698d0] text-white shadow-sm"
                                : "text-gray-600 hover:bg-gray-100"
                            )}
                          >
                            <SubIcon className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{subItem.name}</span>
                          </button>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {/* User info with dropdown */}
      <div className="p-3 border-t border-gray-200" ref={userMenuRef}>
        <button
          onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
          className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200"
        >
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#166099] to-[#3698d0] flex items-center justify-center text-white font-bold shadow-sm text-sm flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0 text-left">
            <div className="text-sm font-semibold text-gray-900 truncate">{userName}</div>
            <div className="text-xs text-[#166099] font-medium">{getRoleName(userRole)}</div>
          </div>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-gray-500 transition-transform duration-200",
              isUserMenuOpen && "rotate-180"
            )}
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
                className="w-full text-left flex items-center font-medium text-red-600 hover:bg-red-50 transition-all duration-200 px-3 py-2.5 gap-2.5 text-sm"
              >
                <LogOut className="h-4 w-4" />
                <span>Cerrar sesion</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
