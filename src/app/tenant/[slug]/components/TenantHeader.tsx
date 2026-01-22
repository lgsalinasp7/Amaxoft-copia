"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  User,
  LogOut,
  ChevronRight,
  Check,
  FileText,
  CreditCard,
  AlertCircle,
  ChevronDown,
  Settings,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { ProfileModal } from "@/components/marketing/ProfileModal";
import type { TenantUserData } from "@/hooks/useTenantSession";

interface TenantHeaderProps {
  tenant: {
    name: string;
    slug: string;
    logoUrl?: string | null;
  };
  productName?: string; // Nombre del producto (ej: "Gestión Empresarial ADM")
  sessionUser?: TenantUserData | null;
  userRole?: string | null;
  sessionLoading?: boolean;
}

// Tipos de notificación para tenants
type TenantNotificationType =
  | "PROJECT_CREATED"
  | "ORDER_COMPLETED"
  | "ORDER_ASSIGNED"
  | "MATERIAL_LOW"
  | "REPORT_READY"
  | "GENERAL";

interface TenantNotification {
  id: string;
  type: TenantNotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// Función para generar breadcrumbs desde el pathname
function getBreadcrumbs(pathname: string, tenantSlug: string) {
  const segments = pathname.split("/").filter(Boolean);
  const tenantIndex = segments.findIndex((s) => s === tenantSlug);
  const relevantSegments = segments.slice(tenantIndex + 1);

  const breadcrumbMap: Record<string, string> = {
    proyectos: "Proyectos",
    nuevo: "Nuevo",
    ordenes: "Órdenes de Trabajo",
    configuracion: "Configuración",
    reportes: "Reportes",
    usuarios: "Usuarios",
    materiales: "Materiales",
    plantillas: "Plantillas",
  };

  return relevantSegments.map((segment, index) => ({
    label: breadcrumbMap[segment] || segment,
    href: `/tenant/${tenantSlug}/${relevantSegments.slice(0, index + 1).join("/")}`,
    isLast: index === relevantSegments.length - 1,
  }));
}

// Helper para obtener el icono de notificación
function getNotificationIcon(type: TenantNotificationType) {
  switch (type) {
    case "PROJECT_CREATED":
      return FileText;
    case "ORDER_COMPLETED":
      return Check;
    case "ORDER_ASSIGNED":
      return CreditCard;
    case "MATERIAL_LOW":
      return AlertCircle;
    case "REPORT_READY":
      return FileText;
    default:
      return Bell;
  }
}

// Helper para obtener el color de notificación
function getNotificationColor(type: TenantNotificationType) {
  switch (type) {
    case "PROJECT_CREATED":
      return "text-blue-600";
    case "ORDER_COMPLETED":
      return "text-green-600";
    case "ORDER_ASSIGNED":
      return "text-[#166099]";
    case "MATERIAL_LOW":
      return "text-orange-500";
    case "REPORT_READY":
      return "text-purple-600";
    default:
      return "text-gray-600";
  }
}

// Helper para formato de tiempo
function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Justo ahora";
  if (diffMins < 60) return `Hace ${diffMins} min`;
  if (diffHours < 24) return `Hace ${diffHours}h`;
  if (diffDays < 7) return `Hace ${diffDays}d`;
  return date.toLocaleDateString("es-MX", { day: "numeric", month: "short" });
}

// Helper para obtener iniciales
function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// Helper para obtener nombre corto
function getShortName(name: string): string {
  const parts = name.split(" ");
  if (parts.length <= 2) return name;
  return `${parts[0]} ${parts[1]}`;
}

export function TenantHeader({
  tenant,
  productName = "Gestión Empresarial ADM",
  sessionUser,
  userRole,
  sessionLoading = false,
}: TenantHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const breadcrumbs = getBreadcrumbs(pathname || "", tenant.slug);

  // Usar datos de la sesión o valores por defecto mientras carga
  const currentUser = {
    name: sessionUser?.name || (sessionLoading ? "Cargando..." : "Usuario"),
    email: sessionUser?.email || "",
    role: userRole || "COLABORADOR",
    code: sessionUser?.code,
  };

  // Estados para dropdowns
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Refs para detectar clicks fuera
  const notificationsRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Obtener URL del avatar del usuario
  const userAvatarUrl = sessionUser?.profilePhoto || sessionUser?.image;

  // Notificaciones mock - En producción vendría de un hook/API
  const [notifications, setNotifications] = useState<TenantNotification[]>([
    {
      id: "1",
      type: "PROJECT_CREATED",
      title: "Nuevo proyecto creado",
      message: "El proyecto 'Edificio Centro' ha sido creado",
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    },
    {
      id: "2",
      type: "ORDER_COMPLETED",
      title: "Orden completada",
      message: "La orden #123 ha sido completada exitosamente",
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
      id: "3",
      type: "MATERIAL_LOW",
      title: "Stock bajo",
      message: "El material 'Cemento' está por debajo del mínimo",
      read: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Obtener función de logout del store
  const { logout } = useAuthStore();

  // Handlers
  const handleLogout = useCallback(async () => {
    setIsUserMenuOpen(false);
    await logout();
    router.push("/");
  }, [router, logout]);

  const handleNotificationClick = useCallback((notification: TenantNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // Cerrar dropdowns al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = getInitials(currentUser.name);
  const displayName = getShortName(currentUser.name);

  // Título de la página actual
  const pageTitle =
    breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1]?.label : "Dashboard";

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm w-full">
      <div className="w-full">
        <div className="px-4 md:px-6 lg:px-8 py-3 md:py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Nombre del Producto - Solo visible en desktop */}
            <div className="hidden lg:flex items-center flex-shrink-0 w-56 xl:w-64 border-r border-gray-200 pr-6">
              <div className="text-center w-full">
                <p className="text-[10px] text-gray-400 uppercase tracking-widest">Producto</p>
                <h2 className="text-xs font-bold text-[#166099] uppercase tracking-wide leading-tight">
                  {productName.split(" ").slice(0, -1).join(" ")}
                </h2>
                <span className="text-lg font-black text-gray-900 tracking-tight">
                  {productName.split(" ").slice(-1)[0]}
                </span>
              </div>
            </div>

            {/* Título y Breadcrumbs */}
            <div className="min-w-0 flex-1 lg:pl-4">
              {/* Breadcrumbs - Desktop */}
              <nav className="hidden md:flex items-center gap-1 text-sm mb-1">
                <Link
                  href={`/tenant/${tenant.slug}`}
                  className="text-gray-500 hover:text-[#166099] transition-colors"
                >
                  Inicio
                </Link>

                {breadcrumbs.map((crumb) => (
                  <React.Fragment key={crumb.href}>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                    {crumb.isLast ? (
                      <span className="font-medium text-gray-900 truncate max-w-[200px]">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="text-gray-500 hover:text-[#166099] transition-colors truncate max-w-[150px]"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </React.Fragment>
                ))}
              </nav>

              {/* Título principal */}
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 truncate">
                {pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">
                Gestiona tu actividad en {tenant.name}
              </p>
            </div>

            {/* Acciones + Notificaciones + Usuario */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {/* Notifications Bell */}
              <div ref={notificationsRef} className="relative">
                <button
                  onClick={() => {
                    setIsNotificationsOpen(!isNotificationsOpen);
                    setIsUserMenuOpen(false);
                  }}
                  className={cn(
                    "relative p-2 sm:p-2.5 rounded-xl border-2 transition-all duration-200",
                    isNotificationsOpen
                      ? "bg-gray-100 border-gray-300"
                      : "bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  )}
                  aria-label="Notificaciones"
                >
                  <Bell className="h-5 w-5 text-gray-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs font-bold text-white bg-red-500 rounded-full shadow-sm">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                <AnimatePresence>
                  {isNotificationsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50"
                    >
                      {/* Header */}
                      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                        <div className="flex items-center gap-2">
                          <Bell className="h-4 w-4 text-[#166099]" />
                          <span className="font-semibold text-gray-900">Notificaciones</span>
                          {unreadCount > 0 && (
                            <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                              {unreadCount} nuevas
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="text-xs text-[#166099] hover:text-[#3698d0] font-medium flex items-center gap-1"
                          >
                            <Check className="h-3 w-3" />
                            Marcar todas
                          </button>
                        )}
                      </div>

                      {/* Notifications List */}
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="py-8 text-center">
                            <Bell className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">No tienes notificaciones</p>
                          </div>
                        ) : (
                          notifications.slice(0, 10).map((notification) => {
                            const Icon = getNotificationIcon(notification.type);
                            const iconColor = getNotificationColor(notification.type);

                            return (
                              <button
                                key={notification.id}
                                onClick={() => handleNotificationClick(notification)}
                                className={cn(
                                  "w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors",
                                  !notification.read && "bg-blue-50/30"
                                )}
                              >
                                <div className="flex gap-3">
                                  <div
                                    className={cn(
                                      "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
                                      !notification.read ? "bg-blue-100" : "bg-gray-100"
                                    )}
                                  >
                                    <Icon className={cn("h-4 w-4", iconColor)} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p
                                      className={cn(
                                        "text-sm truncate",
                                        !notification.read
                                          ? "font-semibold text-gray-900"
                                          : "font-medium text-gray-700"
                                      )}
                                    >
                                      {notification.title}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate mt-0.5">
                                      {notification.message}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                      {formatTimeAgo(notification.createdAt)}
                                    </p>
                                  </div>
                                  {!notification.read && (
                                    <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2" />
                                  )}
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>

                      {/* Footer */}
                      {notifications.length > 0 && (
                        <div className="px-4 py-2 border-t border-gray-100 bg-gray-50">
                          <button
                            onClick={() => setIsNotificationsOpen(false)}
                            className="w-full text-center text-sm text-[#166099] hover:text-[#3698d0] font-medium py-1"
                          >
                            Ver todas las notificaciones
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Menu */}
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(!isUserMenuOpen);
                    setIsNotificationsOpen(false);
                  }}
                  className={cn(
                    "flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl border-2 transition-all duration-200",
                    isUserMenuOpen
                      ? "bg-gray-100 border-gray-300"
                      : "bg-white border-gray-200 hover:border-[#166099]/30 hover:shadow-md"
                  )}
                >
                  {/* Avatar - Muestra imagen si existe, sino iniciales */}
                  {userAvatarUrl ? (
                    <div className="relative w-8 h-8 sm:w-9 sm:h-9 min-w-[32px] sm:min-w-[36px] rounded-full overflow-hidden shadow-md ring-2 ring-white">
                      <Image
                        src={userAvatarUrl}
                        alt={currentUser.name}
                        fill
                        className="object-cover"
                        sizes="36px"
                      />
                    </div>
                  ) : (
                    <div
                      className="w-8 h-8 sm:w-9 sm:h-9 min-w-[32px] sm:min-w-[36px] rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-md"
                      style={{
                        background:
                          "linear-gradient(135deg, #166099 0%, #3698d0 50%, #cc131c 100%)",
                      }}
                    >
                      {initials}
                    </div>
                  )}

                  {/* User Info - Hidden on small screens */}
                  <div className="hidden sm:flex flex-col items-start min-w-0 max-w-[120px]">
                    <span className="text-sm font-semibold text-gray-900 truncate w-full text-left">
                      {displayName}
                    </span>
                    <span className="text-xs text-[#166099] truncate w-full text-left">
                      {currentUser.code || currentUser.role}
                    </span>
                  </div>

                  {/* Chevron */}
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-gray-400 transition-transform duration-200 hidden sm:block",
                      isUserMenuOpen && "rotate-180"
                    )}
                  />
                </button>

                {/* User Dropdown */}
                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50"
                    >
                      {/* User Info Header */}
                      <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                        <div className="flex items-center gap-3">
                          {userAvatarUrl ? (
                            <div className="relative w-11 h-11 rounded-full overflow-hidden shadow-md ring-2 ring-white flex-shrink-0">
                              <Image
                                src={userAvatarUrl}
                                alt={currentUser.name}
                                fill
                                className="object-cover"
                                sizes="44px"
                              />
                            </div>
                          ) : (
                            <div
                              className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md flex-shrink-0"
                              style={{
                                background:
                                  "linear-gradient(135deg, #166099 0%, #3698d0 50%, #cc131c 100%)",
                              }}
                            >
                              {initials}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {displayName}
                            </p>
                            <p className="text-xs text-[#166099] font-medium">{currentUser.role}</p>
                            {currentUser.code && (
                              <p className="text-xs text-gray-500 font-mono">{currentUser.code}</p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="py-1">
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setIsProfileModalOpen(true);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <User className="h-4 w-4 text-gray-500" />
                          <span>Mi Perfil</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            router.push(`/tenant/${tenant.slug}/configuracion`);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <Settings className="h-4 w-4 text-gray-500" />
                          <span>Configuración</span>
                        </button>
                      </div>

                      {/* Logout */}
                      <div className="border-t border-gray-100">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Cerrar sesión</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Modal */}
      <ProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
    </header>
  );
}
