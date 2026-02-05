"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  ClipboardList,
  LayoutDashboard,
  Users,
  Package,
  FileText,
  Settings,
  ChevronDown,
  X,
  FolderKanban,
  BarChart3,
  Calendar,
  CalendarPlus,
  Grid3x3,
  Clock,
  Home,
  ShoppingCart,
  DollarSign,
  CreditCard,
  Calculator,
  History,
  Tag,
  UtensilsCrossed,
  LucideIcon,
  Globe,
  ListTodo,
  Timer,
  AlertTriangle,
  Building,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { usePermissions } from "@/hooks/usePermissions";
import { useAuthStore } from "@/stores/auth-store";

interface TenantSidebarProps {
  tenant: {
    slug: string;
    name: string;
    logoUrl: string | null;
    appType?: string;
  };
  productName?: string;
  appType?: string;
  variant?: "desktop" | "mobile";
  onClose?: () => void;
}

interface MenuItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: string | null; // Permiso requerido para ver este item (null = sin restricción)
  subItems?: MenuItem[];
}

// Mapeo de iconos por nombre (para usar desde el registry)
const iconMap: Record<string, LucideIcon> = {
  Home: Home,
  LayoutDashboard: LayoutDashboard,
  ClipboardList: ClipboardList,
  FolderKanban: FolderKanban,
  Users: Users,
  Package: Package,
  BarChart3: BarChart3,
  Settings: Settings,
  FileText: FileText,
  Calendar: Calendar,
  CalendarPlus: CalendarPlus,
  Grid3x3: Grid3x3,
  Clock: Clock,
  ShoppingCart: ShoppingCart,
  DollarSign: DollarSign,
  CreditCard: CreditCard,
  Calculator: Calculator,
  History: History,
  Tag: Tag,
  UtensilsCrossed: UtensilsCrossed,
  ListTodo: ListTodo,
  Timer: Timer,
  AlertTriangle: AlertTriangle,
  Building: Building,
  Layers: Layers,
};

// Menús por tipo de aplicación con permisos
const menusByAppType: Record<string, MenuItem[]> = {
  // ============================================
  // ADM GERENCIAL - Gestión Tradicional (sin Scrum)
  // ============================================
  "adm-gerencial": [
    { label: "Dashboard", href: "", icon: LayoutDashboard, permission: null },
    {
      label: "Órdenes de Trabajo",
      href: "/ordenes-trabajo",
      icon: ClipboardList,
      permission: "ordenes.ver",
      subItems: [
        {
          label: "Lista de Órdenes",
          href: "/ordenes-trabajo",
          icon: ClipboardList,
          permission: "ordenes.ver",
        },
        {
          label: "Nueva Orden",
          href: "/ordenes-trabajo/nueva",
          icon: ClipboardList,
          permission: "ordenes.crear",
        },
        {
          label: "Plantillas",
          href: "/ordenes-trabajo/plantillas",
          icon: Layers,
          permission: "plantillas.ver",
        },
      ],
    },
    {
      label: "Proyectos",
      href: "/proyectos",
      icon: FolderKanban,
      permission: "proyectos.ver",
      subItems: [
        {
          label: "Lista de Proyectos",
          href: "/proyectos",
          icon: FolderKanban,
          permission: "proyectos.ver",
        },
        {
          label: "Nuevo Proyecto",
          href: "/proyectos/nuevo",
          icon: FolderKanban,
          permission: "proyectos.crear",
        },
      ],
    },
    {
      label: "Recursos",
      href: "/recursos",
      icon: Users,
      permission: "recursos.ver",
      subItems: [
        {
          label: "Equipo",
          href: "/recursos/equipo",
          icon: Users,
          permission: "recursos.ver",
        },
        {
          label: "Materiales",
          href: "/recursos/materiales",
          icon: Package,
          permission: "recursos.ver",
        },
        {
          label: "Registro de Horas",
          href: "/recursos/horas",
          icon: Clock,
          permission: "recursos.ver",
        },
      ],
    },
    { label: "Clientes", href: "/clientes", icon: Building, permission: "clientes.ver" },
    {
      label: "Reportes",
      href: "/reportes",
      icon: BarChart3,
      permission: "reportes.ver",
      subItems: [
        {
          label: "Órdenes de Trabajo",
          href: "/reportes/ordenes",
          icon: ClipboardList,
          permission: "reportes.ver",
        },
        {
          label: "Proyectos",
          href: "/reportes/proyectos",
          icon: FolderKanban,
          permission: "reportes.ver",
        },
        {
          label: "Recursos",
          href: "/reportes/recursos",
          icon: Users,
          permission: "reportes.ver",
        },
      ],
    },
    {
      label: "Configuración",
      href: "/configuracion",
      icon: Settings,
      permission: "configuracion.ver",
    },
  ],

  // ============================================
  // ADM PROYECTOS - Gestión con Scrum
  // ============================================
  "adm-proyectos": [
    { label: "Dashboard", href: "", icon: LayoutDashboard, permission: null },
    {
      label: "Proyectos",
      href: "/proyectos",
      icon: FolderKanban,
      permission: "proyectos.ver",
      subItems: [
        {
          label: "Lista de Proyectos",
          href: "/proyectos",
          icon: FolderKanban,
          permission: "proyectos.ver",
        },
        {
          label: "Nuevo Proyecto",
          href: "/proyectos/nuevo",
          icon: FolderKanban,
          permission: "proyectos.crear",
        },
      ],
    },
    {
      label: "Product Backlog",
      href: "/backlog",
      icon: ListTodo,
      permission: "backlog.ver",
      subItems: [
        {
          label: "Backlog",
          href: "/backlog",
          icon: ListTodo,
          permission: "backlog.ver",
        },
        {
          label: "Tablero Kanban",
          href: "/backlog/kanban",
          icon: Grid3x3,
          permission: "backlog.ver",
        },
      ],
    },
    {
      label: "Sprints",
      href: "/sprints",
      icon: Timer,
      permission: "sprints.ver",
      subItems: [
        {
          label: "Sprint Actual",
          href: "/sprints/actual",
          icon: Timer,
          permission: "sprints.ver",
        },
        {
          label: "Todos los Sprints",
          href: "/sprints",
          icon: Timer,
          permission: "sprints.ver",
        },
        {
          label: "Tablero Sprint",
          href: "/sprints/board",
          icon: Grid3x3,
          permission: "sprints.ver",
        },
      ],
    },
    {
      label: "Equipos",
      href: "/equipos",
      icon: Users,
      permission: "equipos.ver",
      subItems: [
        {
          label: "Lista de Equipos",
          href: "/equipos",
          icon: Users,
          permission: "equipos.ver",
        },
        {
          label: "Miembros",
          href: "/equipos/miembros",
          icon: Users,
          permission: "equipos.ver",
        },
        {
          label: "Capacidad",
          href: "/equipos/capacidad",
          icon: BarChart3,
          permission: "equipos.ver",
        },
      ],
    },
    {
      label: "Eventos Scrum",
      href: "/eventos",
      icon: Calendar,
      permission: "eventos.ver",
      subItems: [
        {
          label: "Calendario",
          href: "/eventos",
          icon: Calendar,
          permission: "eventos.ver",
        },
        {
          label: "Daily Scrum",
          href: "/eventos/dailies",
          icon: Clock,
          permission: "eventos.ver",
        },
        {
          label: "Retrospectivas",
          href: "/eventos/retrospectivas",
          icon: FileText,
          permission: "eventos.ver",
        },
      ],
    },
    {
      label: "Impedimentos",
      href: "/impedimentos",
      icon: AlertTriangle,
      permission: "impedimentos.ver",
    },
    {
      label: "Métricas",
      href: "/metricas",
      icon: BarChart3,
      permission: "metricas.ver",
      subItems: [
        {
          label: "Velocidad",
          href: "/metricas/velocity",
          icon: BarChart3,
          permission: "metricas.ver",
        },
        {
          label: "Burndown Chart",
          href: "/metricas/burndown",
          icon: BarChart3,
          permission: "metricas.ver",
        },
        {
          label: "Valor Ganado (EVM)",
          href: "/metricas/valor-ganado",
          icon: DollarSign,
          permission: "metricas.ver",
        },
        {
          label: "Reportes",
          href: "/metricas/reportes",
          icon: FileText,
          permission: "metricas.ver",
        },
      ],
    },
    {
      label: "Configuración",
      href: "/configuracion",
      icon: Settings,
      permission: "configuracion.ver",
    },
  ],

  // ============================================
  // GESTIÓN ADM LEGACY - Mantener para compatibilidad
  // ============================================
  "gestion-adm": [
    { label: "Dashboard", href: "", icon: LayoutDashboard, permission: null },
    { label: "Proyectos", href: "/proyectos", icon: FolderKanban, permission: "proyectos.ver" },
    {
      label: "Órdenes de Trabajo",
      href: "/ordenes",
      icon: ClipboardList,
      permission: "ordenes.ver",
    },
    { label: "Reportes", href: "/reportes", icon: BarChart3, permission: "reportes.ver" },
    { label: "Usuarios", href: "/usuarios", icon: Users, permission: "usuarios.ver" },
    { label: "Materiales", href: "/materiales", icon: Package, permission: "configuracion.ver" },
    {
      label: "Configuración",
      href: "/configuracion",
      icon: Settings,
      permission: "configuracion.ver",
      subItems: [
        {
          label: "General",
          href: "/configuracion/general",
          icon: Settings,
          permission: "configuracion.ver",
        },
        {
          label: "Plantillas",
          href: "/configuracion/plantillas",
          icon: FileText,
          permission: "configuracion.editar",
        },
      ],
    },
  ],
  "adm-reservas": [
    { label: "Dashboard", href: "", icon: LayoutDashboard, permission: null },
    { label: "Calendario", href: "/reservas", icon: Calendar, permission: "reservas.ver" },
    {
      label: "Nueva Reserva",
      href: "/reservas/nueva",
      icon: CalendarPlus,
      permission: "reservas.crear",
    },
    {
      label: "Calculadora de Platos",
      href: "/calculadora-platos",
      icon: Calculator,
      permission: "calculadora.ver",
    },
    {
      label: "Carga Histórica",
      href: "/carga-historica",
      icon: History,
      permission: "configuracion.editar",
      subItems: [
        {
          label: "Carga Manual",
          href: "/carga-historica/manual",
          icon: FileText,
          permission: "configuracion.editar",
        },
        {
          label: "Importar Excel",
          href: "/carga-historica/excel",
          icon: FileText,
          permission: "configuracion.editar",
        },
      ],
    },
    { label: "Reportes", href: "/reportes", icon: FileText, permission: "reportes.ver" },
    { label: "Equipo de Atención", href: "/staff", icon: Users, permission: "usuarios.ver" },
    { label: "Motivos de Reserva", href: "/motivos", icon: Tag, permission: "configuracion.ver" },
    {
      label: "Menú de Eventos",
      href: "/menu-eventos",
      icon: UtensilsCrossed,
      permission: "configuracion.ver",
    },
    {
      label: "Configuración",
      href: "/configuracion",
      icon: Settings,
      permission: "configuracion.ver",
    },
  ],
  pos: [
    { label: "Ventas", href: "", icon: ShoppingCart, permission: null },
    { label: "Nueva Venta", href: "/venta", icon: CreditCard, permission: "ventas.crear" },
    { label: "Productos", href: "/productos", icon: Package, permission: "inventario.ver" },
    { label: "Categorías", href: "/categorias", icon: Grid3x3, permission: "inventario.ver" },
    { label: "Caja", href: "/caja", icon: DollarSign, permission: "caja.ver" },
    { label: "Mesas", href: "/mesas", icon: Grid3x3, permission: "configuracion.ver" },
    { label: "Reportes", href: "/reportes", icon: BarChart3, permission: "reportes.ver" },
    { label: "Usuarios", href: "/usuarios", icon: Users, permission: "usuarios.ver" },
    {
      label: "Configuración",
      href: "/configuracion",
      icon: Settings,
      permission: "configuracion.ver",
    },
  ],
};

export function TenantSidebar({
  tenant,
  productName = "Gestión Empresarial ADM",
  appType = "gestion-adm",
  variant = "desktop",
  onClose,
}: TenantSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const { hasPermission, isLoading: permissionsLoading } = usePermissions();

  // Handler para ir a la landing page con logout
  const handleGoToLanding = async () => {
    await logout();
    router.push("/");
  };

  // Función para verificar si un item tiene permiso
  const canAccessItem = (item: MenuItem): boolean => {
    // Si no hay permiso definido o es null, siempre tiene acceso
    if (!item.permission) return true;
    // Si los permisos están cargando, mostrar el item (no ocultar prematuramente)
    if (permissionsLoading) return true;
    // Verificar permiso
    return hasPermission(item.permission);
  };

  // Función para filtrar subItems con permisos
  const filterSubItems = (subItems: MenuItem[] | undefined): MenuItem[] | undefined => {
    if (!subItems) return undefined;
    const filtered = subItems.filter(canAccessItem);
    return filtered.length > 0 ? filtered : undefined;
  };

  // Obtener los items de menú según el tipo de app y filtrar por permisos
  const menuItems = useMemo(() => {
    const effectiveAppType = tenant.appType || appType;
    const items = menusByAppType[effectiveAppType] || menusByAppType["gestion-adm"];

    // Filtrar items principales y sus subitems por permisos
    return items
      .filter(canAccessItem)
      .map((item) => ({
        ...item,
        subItems: filterSubItems(item.subItems),
      }))
      .filter((item) => {
        // Si era un item con subitems y ya no tiene ninguno después del filtro, ocultarlo
        const originalItem = items.find((i) => i.label === item.label);
        if (originalItem?.subItems && originalItem.subItems.length > 0) {
          return item.subItems && item.subItems.length > 0;
        }
        return true;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenant.appType, appType, permissionsLoading]);

  const isActive = (href: string) => {
    const fullHref = `/tenant/${tenant.slug}${href}`;
    if (href === "") {
      return pathname === `/tenant/${tenant.slug}`;
    }
    return pathname?.startsWith(fullHref);
  };

  const toggleSubmenu = (label: string) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(label)) {
        newSet.delete(label);
      } else {
        newSet.add(label);
      }
      return newSet;
    });
  };

  const handleNavigation = () => {
    if (variant === "mobile" && onClose) {
      onClose();
    }
  };

  const isMobile = variant === "mobile";

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* ============ HEADER DEL SIDEBAR: Info del Cliente ============ */}
      <div className="border-b border-gray-200 p-4">
        {/* Fila: Cliente + Botón cerrar (mobile) */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {tenant.logoUrl ? (
              <Image
                src={tenant.logoUrl}
                alt={tenant.name}
                width={40}
                height={40}
                className="object-contain h-10 w-10 rounded-lg flex-shrink-0"
              />
            ) : (
              <div
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-white font-bold text-base shadow-md"
                style={{
                  background: "linear-gradient(135deg, #166099 0%, #3698d0 100%)",
                }}
              >
                {tenant.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">Cliente</p>
              <p className="text-sm font-semibold text-gray-900 truncate">{tenant.name}</p>
            </div>
          </div>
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
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const isExpanded = expandedItems.has(item.label);

            return (
              <div key={item.label}>
                {hasSubItems ? (
                  <button
                    onClick={() => toggleSubmenu(item.label)}
                    className={cn(
                      "w-full text-left rounded-lg flex items-center font-medium",
                      "transition-all duration-200 px-3 py-2.5 gap-3 text-sm",
                      active
                        ? "bg-gradient-to-r from-[#166099] to-[#3698d0] text-white shadow-sm"
                        : "text-gray-700 hover:bg-gray-100"
                    )}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        isExpanded && "rotate-180"
                      )}
                    />
                  </button>
                ) : (
                  <Link
                    href={`/tenant/${tenant.slug}${item.href}`}
                    onClick={handleNavigation}
                    className={cn(
                      "w-full text-left rounded-lg flex items-center font-medium",
                      "transition-all duration-200 px-3 py-2.5 gap-3 text-sm",
                      active
                        ? "bg-gradient-to-r from-[#166099] to-[#3698d0] text-white shadow-sm"
                        : "text-gray-700 hover:bg-gray-100"
                    )}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                  </Link>
                )}

                {hasSubItems && isExpanded && (
                  <AnimatePresence>
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 pl-3"
                    >
                      {item.subItems!.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const subActive = isActive(subItem.href);

                        return (
                          <Link
                            key={subItem.label}
                            href={`/tenant/${tenant.slug}${subItem.href}`}
                            onClick={handleNavigation}
                            className={cn(
                              "w-full text-left rounded-lg flex items-center font-medium",
                              "transition-all duration-200 px-3 py-2 gap-2.5 text-sm",
                              subActive
                                ? "bg-gradient-to-r from-[#166099] to-[#3698d0] text-white shadow-sm"
                                : "text-gray-600 hover:bg-gray-100"
                            )}
                          >
                            <SubIcon className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{subItem.label}</span>
                          </Link>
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
      <div className="p-3 border-t border-gray-200 bg-gray-50/50 space-y-2">
        {/* Enlace a la landing page con logout */}
        <button
          onClick={handleGoToLanding}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-[#166099] hover:bg-[#166099]/10 rounded-lg transition-colors"
        >
          <Globe className="h-4 w-4" />
          <span>Amaxoft Web</span>
        </button>
        <div className="text-center">
          <p className="text-[10px] text-gray-400 uppercase tracking-wider">Powered by</p>
          <p className="text-xs text-gray-500 font-medium">Amaxoft</p>
        </div>
      </div>
    </div>
  );
}
