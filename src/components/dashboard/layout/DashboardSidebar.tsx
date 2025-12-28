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
    roles: ["USST", "USPR", "USPL"], // Solo clientes
  },
  {
    name: "Cotizaciones",
    href: "/dashboard/quotations",
    icon: FileText,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"], // Solo administradores y CEOs
  },
  {
    name: "Pagos",
    href: "/dashboard/payments",
    icon: CreditCard,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"], // Solo administradores y CEOs
  },
  {
    name: "Proyectos",
    href: "/dashboard/projects",
    icon: FolderOpen,
    roles: ["USST", "USPR", "USPL", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"], // Clientes y administradores/CEOs
  },
  {
    name: "Productos",
    href: "/dashboard/products",
    icon: Package,
    roles: ["USST", "USPR", "USPL"], // Solo clientes
  },
  {
    name: "Clientes",
    href: "/dashboard/clients",
    icon: Users,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"], // Solo administradores y CEOs
  },
  {
    name: "Empresas",
    href: "/dashboard/empresas",
    icon: Building2,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"], // Solo administradores y CEOs
  },
  {
    name: "Configuración",
    href: "/dashboard/settings",
    icon: Settings,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"], // Solo administradores y CEOs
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
  userAvatar,
}: DashboardSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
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

  // Auto-expand configuración si estamos en una ruta de settings
  React.useEffect(() => {
    if (pathname?.startsWith("/dashboard/settings")) {
      setExpandedItems((prev) => new Set(prev).add("Configuración"));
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
        fixed inset-y-0 left-0 z-50 bg-white border-r border-gray-200 flex flex-col 
        shadow-lg lg:shadow-sm h-screen transform transition-all duration-300 ease-in-out
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
        style={{
          width: "clamp(200px, 12vw, 320px)",
          margin: 0,
          padding: 0,
        }}
      >
        {/* Logo */}
        <div
          className="border-b border-gray-200"
          style={{
            paddingTop: "clamp(1rem, 3vw, 2rem)",
            paddingBottom: "clamp(0.625rem, 1.75vw, 1.25rem)",
            paddingLeft: "clamp(0.5rem, 2vw, 1rem)",
            paddingRight: "clamp(0.5rem, 2vw, 1rem)",
          }}
        >
          <div className="flex items-center justify-center">
            <Image
              src="/amasoftLogoRec.svg"
              alt="Amaxoft Logo"
              width={160}
              height={60}
              className="object-contain"
              style={{ height: "auto", maxWidth: "clamp(120px, 10vw, 160px)" }}
              priority
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 fluid-padding-sm overflow-y-auto">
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
                        router.push(item.href);
                        setIsMobileOpen(false);
                      }
                    }}
                    className={`
                      w-full text-left rounded-lg flex items-center font-medium 
                      transition-all duration-200 fluid-text-sm fluid-padding-sm fluid-gap-sm
                      ${
                        active
                          ? "bg-gradient-to-r from-[#166099] to-[#3698d0] text-white shadow-sm"
                          : "text-gray-700 hover:bg-gray-50"
                      }
                    `}
                  >
                    <div
                      className="flex-shrink-0 flex items-center justify-center"
                      style={{
                        width: "clamp(0.875rem, 1.2vw, 1rem)",
                        height: "clamp(0.875rem, 1.2vw, 1rem)",
                        minWidth: "0.875rem",
                        minHeight: "0.875rem",
                      }}
                    >
                      <Icon className="w-full h-full flex-shrink-0 block" />
                    </div>
                    <span className="flex-1">{item.name}</span>
                    {hasSubItems && (
                      <ChevronDown
                        className="transition-transform duration-200"
                        style={{
                          width: "clamp(0.875rem, 1.2vw, 1rem)",
                          height: "clamp(0.875rem, 1.2vw, 1rem)",
                          transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                        }}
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
                        className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 pl-2"
                      >
                        {filteredSubItems.map((subItem) => {
                          const SubIcon = subItem.icon;
                          const subActive = isActive(subItem.href);
                          return (
                            <button
                              key={subItem.name}
                              onClick={() => {
                                router.push(subItem.href);
                                setIsMobileOpen(false);
                              }}
                              className={`
                                w-full text-left rounded-lg flex items-center font-medium 
                                transition-all duration-200 fluid-text-xs fluid-padding-sm fluid-gap-sm
                                ${
                                  subActive
                                    ? "bg-gradient-to-r from-[#166099] to-[#3698d0] text-white shadow-sm"
                                    : "text-gray-600 hover:bg-gray-50"
                                }
                              `}
                            >
                              <div
                                className="flex-shrink-0 flex items-center justify-center"
                                style={{
                                  width: "clamp(0.75rem, 1vw, 0.875rem)",
                                  height: "clamp(0.75rem, 1vw, 0.875rem)",
                                  minWidth: "0.75rem",
                                  minHeight: "0.75rem",
                                }}
                              >
                                <SubIcon className="w-full h-full flex-shrink-0 block" />
                              </div>
                              <span>{subItem.name}</span>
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
        <div className="fluid-padding-sm border-t border-gray-200" ref={userMenuRef}>
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="w-full flex items-center fluid-gap-sm fluid-padding-sm rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200"
          >
            <div
              className="rounded-full bg-gradient-to-br from-[#166099] to-[#3698d0] flex items-center justify-center text-white font-bold shadow-sm"
              style={{
                width: "clamp(2.5rem, 3vw, 2.75rem)",
                height: "clamp(2.5rem, 3vw, 2.75rem)",
                fontSize: "clamp(0.75rem, 1vw, 0.875rem)",
              }}
            >
              {initials}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="fluid-text-sm font-semibold text-gray-900 truncate">{userName}</div>
              <div className="fluid-text-xs text-[#166099] font-medium">
                {getRoleName(userRole)}
              </div>
            </div>
            <ChevronDown
              className="text-gray-500 transition-transform duration-200"
              style={{
                width: "clamp(0.875rem, 1.2vw, 1rem)",
                height: "clamp(0.875rem, 1.2vw, 1rem)",
                transform: isUserMenuOpen ? "rotate(180deg)" : "rotate(0deg)",
              }}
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
                  className="w-full text-left flex items-center font-medium text-red-600 hover:bg-red-50 transition-all duration-200 fluid-text-sm fluid-padding-sm fluid-gap-sm"
                >
                  <LogOut
                    style={{
                      width: "clamp(0.875rem, 1.2vw, 1rem)",
                      height: "clamp(0.875rem, 1.2vw, 1rem)",
                    }}
                  />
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
