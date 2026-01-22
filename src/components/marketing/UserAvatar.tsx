"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, LogOut, ChevronDown, LayoutDashboard, FileText } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouter } from "next/navigation";
import { useI18n } from "@/hooks/useI18n";
import { ProfileModal } from "./ProfileModal";
import Image from "next/image";

interface UserAvatarProps {
  onLoginClick: () => void;
  className?: string;
}

export default function UserAvatar({ onLoginClick, className = "" }: UserAvatarProps) {
  const { t } = useI18n();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [hasQuotations, setHasQuotations] = useState(false);
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Función para obtener solo el primer nombre y primer apellido
  const getShortName = (fullName: string | null | undefined): string => {
    if (!fullName || typeof fullName !== "string") {
      return "Usuario";
    }
    const trimmed = fullName.trim();
    if (!trimmed) {
      return "Usuario";
    }
    // Filtrar caracteres extraños como @, node, etc.
    const cleaned = trimmed.replace(/[@()0-9]/g, "").trim();
    if (!cleaned || cleaned.toLowerCase().includes("node")) {
      return "Usuario";
    }
    const parts = cleaned
      .split(/\s+/)
      .filter((part) => part.length > 0 && !part.toLowerCase().includes("node"));
    if (parts.length === 0) {
      return "Usuario";
    }
    if (parts.length <= 2) return cleaned;
    // Primer nombre + primer apellido (asumiendo formato: "nombre1 nombre2 apellido1 apellido2")
    // Tomamos el primer y el tercero si hay 4 partes, o primero y segundo si hay 3
    if (parts.length === 4) {
      return `${parts[0]} ${parts[2]}`; // Primer nombre + primer apellido
    }
    return `${parts[0]} ${parts[1]}`; // Primer nombre + siguiente palabra
  };

  // Cerrar dropdown con ESC
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape" && isDropdownOpen) {
        setIsDropdownOpen(false);
      }
    },
    [isDropdownOpen]
  );

  // Cerrar dropdown al hacer clic fuera
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
      setIsDropdownOpen(false);
    }
  }, []);

  // Event listeners para ESC y clic fuera
  useEffect(() => {
    if (isDropdownOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen, handleKeyDown, handleClickOutside]);

  const handleLogout = async () => {
    await logout();
    setIsDropdownOpen(false);
    // Redirigir a landing page después del logout
    router.push("/");
  };

  const handleProfileClick = () => {
    setIsProfileModalOpen(true);
    setIsDropdownOpen(false);
  };

  // Verificar si el usuario tiene cotizaciones (usuarios nuevos con membresía o solo servicios)
  useEffect(() => {
    if (isAuthenticated && user && !user.hasCompletedPurchase) {
      const checkQuotations = async () => {
        try {
          const response = await fetch("/api/quotations/user", {
            method: "GET",
            credentials: "include",
          });

          if (response.ok) {
            const data = await response.json();
            // Verificar si tiene cotizaciones (con membresía o solo servicios)
            if (data.success && data.data?.quotations && data.data.quotations.length > 0) {
              setHasQuotations(true);
            }
          }
        } catch (error) {
          console.error("Error checking quotations:", error);
        }
      };

      checkQuotations();
    }
  }, [isAuthenticated, user]);

  const handleMyQuotationsClick = () => {
    setIsDropdownOpen(false);
    // Navegar a la sección de gestión de cotizaciones
    const element = document.getElementById("gestion-cotizaciones");
    if (element) {
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - 100; // Offset para mostrar el título completo
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  // Si no está autenticado, mostrar botones de login/register
  if (!isAuthenticated || !user) {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onLoginClick}
          className="px-4 py-2 text-sm font-bold text-white bg-amaxoft-blue rounded-lg hover:bg-amaxoft-blue-dark transition-all duration-300 shadow-md hover:shadow-lg"
          data-testid="login-button"
        >
          {t("userAvatar.login")}
        </motion.button>
      </div>
    );
  }

  // Generar iniciales del usuario
  const getInitials = (name: string | null | undefined) => {
    if (!name || typeof name !== "string") {
      return "U"; // Inicial por defecto si no hay nombre
    }
    // Filtrar caracteres extraños y "node"
    const cleaned = name.replace(/[@()0-9]/g, "").trim();
    if (!cleaned || cleaned.toLowerCase().includes("node")) {
      return "U";
    }
    const parts = cleaned
      .split(" ")
      .filter((word) => word.length > 0 && !word.toLowerCase().includes("node"));
    if (parts.length === 0) {
      return cleaned.charAt(0).toUpperCase() || "U";
    }
    return parts
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Obtener nombre para mostrar - usar email si no hay nombre
  const userName = user?.name || user?.email || "Usuario";
  const initials = getInitials(userName);

  // Nombre corto para mostrar (primer nombre + primer apellido)
  // Si no hay nombre pero hay email, usar la parte antes del @ del email
  const displayName = user?.name
    ? getShortName(user.name)
    : user?.email
      ? user.email.split("@")[0]
      : "Usuario";

  // Obtener URL del avatar del usuario
  const userAvatarUrl = user?.profilePhoto || user?.image;

  return (
    <div ref={dropdownRef} className={`relative ${className}`} style={{ zIndex: 9999 }}>
      {/* Avatar Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={(e) => {
          e.stopPropagation();
          setIsDropdownOpen(!isDropdownOpen);
        }}
        className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-white border-2 border-slate-200 hover:border-amaxoft-blue/50 hover:shadow-lg transition-all duration-300 group shadow-sm max-w-[280px]"
        data-testid="user-avatar"
      >
        {/* Avatar Circle - Muestra imagen si existe, sino iniciales */}
        {userAvatarUrl ? (
          <div className="relative w-9 h-9 min-w-[36px] rounded-full overflow-hidden shadow-lg ring-2 ring-white/30 group-hover:ring-amaxoft-blue/20 transition-all duration-300">
            <Image
              src={userAvatarUrl}
              alt={displayName}
              fill
              className="object-cover"
              sizes="36px"
            />
          </div>
        ) : (
          <div
            className="w-9 h-9 min-w-[36px] rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg ring-2 ring-white/30 group-hover:ring-amaxoft-blue/20 transition-all duration-300"
            style={{
              background: "linear-gradient(135deg, #166099 0%, #3698d0 50%, #cc131c 100%)",
            }}
          >
            {initials}
          </div>
        )}

        {/* User Name */}
        <div className="flex flex-col items-start min-w-0 flex-1">
          <span className="text-sm font-semibold text-slate-800 group-hover:text-amaxoft-blue transition-colors duration-300 truncate w-full text-left">
            {displayName}
          </span>
          <span className="text-xs text-slate-500 truncate w-full text-left">
            {user.customId || user.role}
          </span>
        </div>

        {/* Dropdown Arrow */}
        <ChevronDown
          className={`w-4 h-4 min-w-[16px] text-slate-400 group-hover:text-amaxoft-blue transition-all duration-200 ${
            isDropdownOpen ? "rotate-180" : ""
          }`}
        />
      </motion.button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isDropdownOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm"
              style={{ zIndex: 9998 }}
              onClick={() => setIsDropdownOpen(false)}
            />

            {/* Dropdown Content */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2"
              style={{ zIndex: 9999 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* User Info */}
              <div className="px-4 py-3 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  {userAvatarUrl ? (
                    <div className="relative w-10 h-10 rounded-full overflow-hidden shadow-md ring-2 ring-white">
                      <Image
                        src={userAvatarUrl}
                        alt={displayName}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    </div>
                  ) : (
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md"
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
                      {user?.name || user?.email?.split("@")[0] || "Usuario"}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{user?.email || "Sin email"}</p>
                    <p className="text-xs text-amaxoft-blue font-medium">
                      {user?.customId || user?.role || "Usuario"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="py-2">
                {/* Roles administrativos que siempre tienen acceso al dashboard */}
                {(() => {
                  const adminRoles = [
                    "ADM1",
                    "ADM2",
                    "ASIN",
                    "ASEX",
                    "CEO1",
                    "CEO2",
                    "CEO3",
                    "CEOM",
                  ];
                  const isAdminRole = adminRoles.includes(user.role || "");
                  const hasAccess = user.hasCompletedPurchase || isAdminRole;

                  return hasAccess ? (
                    <>
                      {/* Dashboard - Para usuarios con acceso */}
                      <motion.button
                        whileHover={{ backgroundColor: "#f8fafc" }}
                        onClick={() => {
                          router.push("/dashboard");
                          setIsDropdownOpen(false);
                        }}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-amaxoft-blue" />
                        <span>{t("userAvatar.menu.dashboard")}</span>
                      </motion.button>
                    </>
                  ) : null;
                })()}

                {/* Mis Cotizaciones - Solo para usuarios nuevos con cotizaciones */}
                {hasQuotations && (
                  <motion.button
                    whileHover={{ backgroundColor: "#f8fafc" }}
                    onClick={handleMyQuotationsClick}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <FileText className="w-4 h-4 text-amaxoft-blue" />
                    <span>Mis Cotizaciones</span>
                  </motion.button>
                )}

                {/* Perfil - Siempre visible */}
                <motion.button
                  whileHover={{ backgroundColor: "#f8fafc" }}
                  onClick={handleProfileClick}
                  className="w-full flex items-center space-x-3 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <User className="w-4 h-4 text-gray-500" />
                  <span>{t("userAvatar.menu.profile")}</span>
                </motion.button>
              </div>

              {/* Logout */}
              <div className="border-t border-gray-100 pt-2">
                <motion.button
                  whileHover={{ backgroundColor: "#fef2f2" }}
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t("userAvatar.menu.logout")}</span>
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Profile Modal */}
      <ProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
    </div>
  );
}
