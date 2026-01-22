"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  Users,
  CreditCard,
  Package,
  Briefcase,
  FileText,
  Building2,
  Image as ImageIcon,
  Settings,
  ChevronDown,
  X,
  Database,
  Shield,
  Globe,
} from "lucide-react";
import Image from "next/image";
import { UserRole } from "@/types/auth-extended";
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
    name: "Maestros",
    href: "/dashboard/maestros",
    icon: Database,
    roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    subItems: [
      {
        name: "Roles de Tenant",
        href: "/dashboard/maestros/roles",
        icon: Shield,
        roles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
      },
    ],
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

export default function DashboardSidebar({
  userRole,
  variant = "desktop",
  onClose,
}: DashboardSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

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

  // Auto-expand menus si estamos en una ruta correspondiente
  useEffect(() => {
    if (pathname?.startsWith("/dashboard/settings")) {
      setExpandedItems((prev) => new Set(prev).add("Configuracion"));
    }
    if (pathname?.startsWith("/dashboard/maestros")) {
      setExpandedItems((prev) => new Set(prev).add("Maestros"));
    }
  }, [pathname]);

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
      {/* Header del sidebar - Solo en mobile con logo */}
      {isMobile && (
        <div className="flex items-center justify-between border-b border-gray-200 p-4">
          <div className="flex items-center justify-center flex-1">
            <Image
              src="/amasoftLogoRec.svg"
              alt="Amaxoft Logo"
              width={120}
              height={40}
              className="object-contain h-auto max-w-[120px]"
              priority
            />
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Cerrar menu"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className={cn("flex-1 overflow-y-auto p-3", !isMobile && "pt-4")}>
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

      {/* Footer - Enlace a Amaxoft Web y versión */}
      <div className="p-3 border-t border-gray-200 space-y-2">
        {/* Enlace a la landing page */}
        <button
          onClick={() => router.push("/")}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#166099] hover:bg-[#166099]/10 rounded-lg transition-colors"
        >
          <Globe className="h-4 w-4" />
          <span>Amaxoft Web</span>
        </button>
        <p className="text-xs text-gray-400 text-center">Amaxoft v1.0</p>
      </div>
    </div>
  );
}
