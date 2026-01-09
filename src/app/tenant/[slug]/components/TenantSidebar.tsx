"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  Users,
  Package,
  FileText,
  Settings,
  ChevronLeft,
  BarChart3,
  X,
  FolderKanban,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface TenantSidebarProps {
  tenant: {
    slug: string;
    name: string;
    logoUrl: string | null;
  };
  variant?: "desktop" | "mobile";
  onClose?: () => void;
}

const menuItems = [
  {
    label: "Dashboard",
    href: "",
    icon: LayoutDashboard,
  },
  {
    label: "Proyectos",
    href: "/proyectos",
    icon: FolderKanban,
  },
  {
    label: "Ordenes de Trabajo",
    href: "/ordenes",
    icon: ClipboardList,
  },
  {
    label: "Reportes",
    href: "/reportes",
    icon: BarChart3,
  },
  {
    label: "Recursos Humanos",
    href: "/configuracion/usuarios",
    icon: Users,
  },
  {
    label: "Materiales",
    href: "/configuracion/materiales",
    icon: Package,
  },
  {
    label: "Plantillas",
    href: "/configuracion/plantillas",
    icon: FileText,
  },
  {
    label: "Configuracion",
    href: "/configuracion",
    icon: Settings,
  },
];

export function TenantSidebar({ tenant, variant = "desktop", onClose }: TenantSidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const basePath = `/tenant/${tenant.slug}`;
  const isMobile = variant === "mobile";

  const isActive = (href: string) => {
    if (!pathname) return false;
    const fullPath = `${basePath}${href}`;
    if (href === "") {
      return pathname === basePath || pathname === `${basePath}/`;
    }
    return pathname.startsWith(fullPath);
  };

  const handleNavigation = () => {
    if (isMobile) {
      onClose?.();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Header del sidebar */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        {(!isCollapsed || isMobile) && (
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {tenant.logoUrl ? (
              <img
                src={tenant.logoUrl}
                alt={tenant.name}
                className="h-8 w-8 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-semibold flex-shrink-0">
                {tenant.name.charAt(0)}
              </div>
            )}
            <span className="font-semibold text-gray-900 truncate">{tenant.name}</span>
          </div>
        )}
        {/* Boton colapsar - Solo desktop */}
        {!isMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="flex-shrink-0"
          >
            <ChevronLeft
              className={cn("h-4 w-4 transition-transform", isCollapsed && "rotate-180")}
            />
          </Button>
        )}
        {/* Boton cerrar - Solo mobile */}
        {isMobile && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors flex-shrink-0"
            aria-label="Cerrar menu"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        )}
      </div>

      {/* Menu de navegacion */}
      <nav className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={`${basePath}${item.href}`}
                  onClick={handleNavigation}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                    active
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "text-gray-700 hover:bg-gray-100",
                    isCollapsed && !isMobile && "justify-center px-2"
                  )}
                  title={isCollapsed && !isMobile ? item.label : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {(!isCollapsed || isMobile) && <span className="truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer del sidebar */}
      {(!isCollapsed || isMobile) && (
        <div className="border-t p-4">
          <p className="text-xs text-gray-500">Ordenes de Trabajo v1.0</p>
        </div>
      )}
    </div>
  );
}
