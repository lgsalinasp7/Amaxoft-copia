"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  ChevronDown,
  Bell,
  LogOut,
  User,
  Check,
  FileText,
  CreditCard,
  AlertCircle,
} from "lucide-react";
import {
  useDashboardNotifications,
  DashboardNotification,
} from "@/hooks/useDashboardNotifications";
import { useAuthStore } from "@/stores/auth-store";
import { UserRole } from "@/types/auth-extended";
import { cn } from "@/lib/utils";
import { ProfileModal } from "@/components/marketing/ProfileModal";

interface DashboardHeaderProps {
  roleName: string;
  userName: string;
  userRole: UserRole;
  userCode?: string;
}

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

const getNotificationIcon = (type: string) => {
  switch (type) {
    case "QUOTATION_CREATED":
    case "QUOTATION_APPROVED":
    case "QUOTATION_REJECTED":
      return FileText;
    case "PAYMENT_RECEIVED":
    case "PAYMENT_FAILED":
      return CreditCard;
    default:
      return AlertCircle;
  }
};

const getNotificationColor = (type: string) => {
  switch (type) {
    case "QUOTATION_APPROVED":
    case "PAYMENT_RECEIVED":
      return "text-green-500";
    case "QUOTATION_REJECTED":
    case "PAYMENT_FAILED":
      return "text-red-500";
    case "QUOTATION_CREATED":
      return "text-blue-500";
    default:
      return "text-gray-500";
  }
};

const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Hace un momento";
  if (diffInSeconds < 3600) return `Hace ${Math.floor(diffInSeconds / 60)} min`;
  if (diffInSeconds < 86400) return `Hace ${Math.floor(diffInSeconds / 3600)} h`;
  if (diffInSeconds < 604800) return `Hace ${Math.floor(diffInSeconds / 86400)} d`;
  return date.toLocaleDateString("es-CO", { day: "numeric", month: "short" });
};

export default function DashboardHeader({
  roleName,
  userName,
  userRole,
  userCode,
}: DashboardHeaderProps) {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useDashboardNotifications();

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Obtener URL del avatar del usuario
  const userAvatarUrl = user?.profilePhoto || user?.image;

  // Get initials from name
  const getInitials = (name: string) => {
    if (!name) return "U";
    const parts = name
      .trim()
      .split(/\s+/)
      .filter((p) => p.length > 0);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length > 2 ? 2 : 1].charAt(0)).toUpperCase();
  };

  // Get short name (first name + first last name)
  const getShortName = (fullName: string): string => {
    if (!fullName) return "Usuario";
    const parts = fullName
      .trim()
      .split(/\s+/)
      .filter((p) => p.length > 0);
    if (parts.length <= 2) return fullName;
    if (parts.length === 4) return `${parts[0]} ${parts[2]}`;
    return `${parts[0]} ${parts[1]}`;
  };

  const initials = getInitials(userName);
  const displayName = getShortName(userName);

  const handleLogout = async () => {
    await logout();
    setIsUserMenuOpen(false);
    router.push("/");
  };

  const handleNotificationClick = async (notification: DashboardNotification) => {
    if (!notification.sent) {
      await markAsRead(notification.id);
    }
    setIsNotificationsOpen(false);
  };

  // Close dropdowns on click outside
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
      setIsNotificationsOpen(false);
    }
    if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
      setIsUserMenuOpen(false);
    }
  }, []);

  useEffect(() => {
    if (isNotificationsOpen || isUserMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isNotificationsOpen, isUserMenuOpen, handleClickOutside]);

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm w-full">
      <div className="w-full">
        <div className="px-4 md:px-6 lg:px-8 py-3 md:py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Logo - Solo visible en desktop (sidebar oculto para que el header sea unificado) */}
            <div className="hidden lg:flex items-center flex-shrink-0 w-56 xl:w-64 border-r border-gray-200 pr-6">
              <Image
                src="/amasoftLogoRec.svg"
                alt="Amaxoft Logo"
                width={140}
                height={45}
                className="object-contain h-auto max-w-[140px]"
                priority
              />
            </div>

            {/* Titulo y descripcion - Con padding izquierdo para separación */}
            <div className="min-w-0 flex-1 lg:pl-4">
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 truncate">
                Dashboard {roleName}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">
                Vista general de tu actividad en Amaxoft
              </p>
            </div>

            {/* Acciones: Notificaciones + Usuario */}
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
                      className="absolute right-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-80 md:w-96 max-w-[384px] bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50"
                    >
                      {/* Header */}
                      <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                        <div className="flex items-center gap-2">
                          <Bell className="h-4 w-4 text-primary" />
                          <span className="font-semibold text-gray-900 text-sm sm:text-base">
                            Notificaciones
                          </span>
                          {unreadCount > 0 && (
                            <span className="text-xs bg-red-100 text-red-600 px-1.5 sm:px-2 py-0.5 rounded-full font-medium">
                              {unreadCount} nuevas
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="text-xs text-primary hover:text-accent font-medium flex items-center gap-1"
                          >
                            <Check className="h-3 w-3" />
                            <span className="hidden sm:inline">Marcar todas</span>
                          </button>
                        )}
                      </div>

                      {/* Notifications List */}
                      <div className="max-h-72 sm:max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="py-6 sm:py-8 text-center">
                            <Bell className="h-8 sm:h-10 w-8 sm:w-10 text-gray-300 mx-auto mb-2" />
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
                                  "w-full text-left px-3 sm:px-4 py-2.5 sm:py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors",
                                  !notification.sent && "bg-blue-50/30"
                                )}
                              >
                                <div className="flex gap-2 sm:gap-3">
                                  <div
                                    className={cn(
                                      "flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center",
                                      !notification.sent ? "bg-blue-100" : "bg-gray-100"
                                    )}
                                  >
                                    <Icon className={cn("h-3.5 w-3.5 sm:h-4 sm:w-4", iconColor)} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p
                                      className={cn(
                                        "text-sm truncate",
                                        !notification.sent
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
                                  {!notification.sent && (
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
                        <div className="px-3 sm:px-4 py-2 border-t border-gray-100 bg-gray-50">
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
                        alt={userName}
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

                  {/* User Info - Hidden on mobile */}
                  <div className="hidden sm:flex flex-col items-start min-w-0 max-w-[120px]">
                    <span className="text-sm font-semibold text-gray-900 truncate w-full text-left">
                      {displayName}
                    </span>
                    <span className="text-xs text-primary truncate w-full text-left">
                      {userCode || getRoleName(userRole)}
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
                      className="absolute right-0 top-full mt-2 w-56 sm:w-64 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50"
                    >
                      {/* User Info Header */}
                      <div className="px-3 sm:px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                        <div className="flex items-center gap-3">
                          {userAvatarUrl ? (
                            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden shadow-md ring-2 ring-white flex-shrink-0">
                              <Image
                                src={userAvatarUrl}
                                alt={userName}
                                fill
                                className="object-cover"
                                sizes="44px"
                              />
                            </div>
                          ) : (
                            <div
                              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-md flex-shrink-0"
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
                            <p className="text-xs text-primary font-medium">
                              {getRoleName(userRole)}
                            </p>
                            {userCode && (
                              <p className="text-xs text-gray-500 font-mono">{userCode}</p>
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
                          className="w-full flex items-center gap-3 px-3 sm:px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <User className="h-4 w-4 text-gray-500" />
                          <span>Mi Perfil</span>
                        </button>
                      </div>

                      {/* Logout */}
                      <div className="border-t border-gray-100">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 sm:px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Cerrar sesion</span>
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
