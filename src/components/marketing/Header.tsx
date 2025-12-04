"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Menu, X, Phone, CreditCard } from "lucide-react";
import Image from "next/image";
import UserAvatar from "./UserAvatar";
import { useAuthStore } from "@/stores/auth-store";
import { useI18n } from "@/hooks/useI18n";

interface HeaderProps {
  onLoginClick: () => void;
  onNavigate: (sectionId: string) => void;
  activeSection?: string;
}

const Header: React.FC<HeaderProps> = ({ onLoginClick, onNavigate, activeSection = "inicio" }) => {
  const { isAuthenticated, user } = useAuthStore();
  const { t, changeLanguage, currentLanguage } = useI18n();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  interface NavigationItem {
    labelKey: string;
    id: string;
  }

  const navigationItems: NavigationItem[] = [
    {
      labelKey: "header.navigation.home",
      id: "inicio",
    },
    {
      labelKey: "header.navigation.about",
      id: "nosotros",
    },
    {
      labelKey: "header.navigation.history",
      id: "historia",
    },
    {
      labelKey: "header.navigation.membership",
      id: "membresia",
    },
    {
      labelKey: "header.navigation.products",
      id: "productos",
    },
    {
      labelKey: "header.navigation.services",
      id: "servicios",
    },
    {
      labelKey: "header.navigation.contact",
      id: "contacto",
    },
  ];

  const toggleLanguage = () => {
    const newLang = currentLanguage === "es" ? "en" : "es";
    changeLanguage(newLang);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? "bg-white/95 backdrop-blur-xl shadow-2xl border-b border-amaxoft-blue/20" : "bg-white/90 backdrop-blur-md"}`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-14 md:h-16 lg:h-18 xl:h-22">
          {/* Premium Logo */}
          <motion.div
            initial={{
              opacity: 0,
              x: -20,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            className="flex items-center space-x-4"
          >
            {/* Real AMAXOFT Logo */}
            <motion.div
              className="relative"
              whileHover={{
                scale: 1.05,
                rotate: 2,
              }}
              transition={{
                duration: 0.3,
              }}
            >
              <Image
                src="/amasoftLogoRec.svg"
                alt="AMAXOFT IT SOLUTIONS"
                width={140}
                height={56}
                className="drop-shadow-lg w-32 h-12 md:w-36 md:h-14 lg:w-40 lg:h-16 xl:w-44 xl:h-18"
                style={{ height: "auto" }}
                priority
              />
            </motion.div>
          </motion.div>

          {/* Premium Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-3 xl:space-x-6">
            {navigationItems.map((item, index) => {
              const isActive = activeSection === item.id;

              if (item.id === "membresia") {
                return (
                  <motion.button
                    key={item.id}
                    initial={{
                      opacity: 0,
                      y: -10,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      delay: index * 0.1,
                    }}
                    onClick={() => onNavigate("membresia")}
                    className={`relative font-semibold transition-all duration-300 px-2 py-1 lg:px-3 lg:py-2 rounded-lg text-sm lg:text-base ${
                      isActive
                        ? "text-amaxoft-blue bg-amaxoft-blue/20"
                        : "text-slate-700 hover:text-amaxoft-blue hover:bg-amaxoft-blue/10"
                    }`}
                  >
                    {t(item.labelKey)}
                    <motion.span
                      className="absolute -bottom-1 left-0 h-0.5 amaxoft-gradient-primary rounded-full"
                      initial={{
                        width: isActive ? "100%" : 0,
                      }}
                      animate={{
                        width: isActive ? "100%" : 0,
                      }}
                      whileHover={{
                        width: "100%",
                      }}
                      transition={{
                        duration: 0.3,
                      }}
                    />
                  </motion.button>
                );
              }

              return (
                <motion.button
                  key={item.id}
                  initial={{
                    opacity: 0,
                    y: -10,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay: index * 0.1,
                  }}
                  onClick={() => onNavigate(item.id)}
                  className={`relative font-semibold transition-all duration-300 px-2 py-1 lg:px-3 lg:py-2 rounded-lg group text-sm lg:text-base ${
                    isActive
                      ? "text-amaxoft-blue bg-amaxoft-blue/20"
                      : "text-slate-700 hover:text-amaxoft-blue hover:bg-amaxoft-blue/10"
                  }`}
                >
                  {t(item.labelKey)}
                  <motion.span
                    className="absolute -bottom-1 left-0 h-0.5 amaxoft-gradient-primary rounded-full"
                    initial={{
                      width: isActive ? "100%" : 0,
                    }}
                    animate={{
                      width: isActive ? "100%" : 0,
                    }}
                    whileHover={{
                      width: "100%",
                    }}
                    transition={{
                      duration: 0.3,
                    }}
                  />
                </motion.button>
              );
            })}

            {/* Language Selector */}
            <motion.div
              initial={{
                opacity: 0,
                y: -10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: navigationItems.length * 0.1,
              }}
              className="relative group"
            >
              <motion.button
                onClick={toggleLanguage}
                whileHover={{
                  scale: 1.05,
                }}
                whileTap={{
                  scale: 0.95,
                }}
                className="flex items-center space-x-1 lg:space-x-2 px-2 py-1 lg:px-3 lg:py-2 rounded-lg hover:bg-amaxoft-blue/10 transition-all duration-300 group"
              >
                <div className="w-6 h-4 rounded-sm overflow-hidden shadow-sm border border-slate-200">
                  {currentLanguage === "es" ? (
                    <div className="w-full h-full bg-gradient-to-b from-red-500 via-yellow-400 to-red-500 relative">
                      <div className="absolute inset-y-0 left-0 w-1/3 bg-red-500"></div>
                      <div className="absolute inset-y-0 right-0 w-1/3 bg-red-500"></div>
                    </div>
                  ) : (
                    <div className="w-full h-full relative bg-blue-600">
                      <div className="absolute top-0 left-0 w-full h-1/3 bg-red-500"></div>
                      <div className="absolute bottom-0 left-0 w-full h-1/3 bg-red-500"></div>
                      <div className="absolute top-1/3 left-0 w-full h-1/3 bg-white"></div>
                      <div className="absolute top-0 left-0 w-1/4 h-full bg-blue-600"></div>
                      <div className="absolute top-1/4 left-1/4 w-1/12 h-1/12 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
                <span className="text-slate-700 hover:text-amaxoft-blue font-semibold text-xs lg:text-sm transition-colors">
                  {currentLanguage === "es" ? "ES" : "EN"}
                </span>
                <motion.span
                  className="absolute -bottom-1 left-0 h-0.5 amaxoft-gradient-primary rounded-full"
                  initial={{
                    width: 0,
                  }}
                  whileHover={{
                    width: "100%",
                  }}
                  transition={{
                    duration: 0.3,
                  }}
                />
              </motion.button>
            </motion.div>

            {/* Menú Dinámico para Usuarios Autenticados */}
            {isAuthenticated &&
              (user?.hasCompletedPurchase ||
                ["ADM1", "ADM2", "ASIN", "ASEX", "CEO1", "CEO2", "CEO3", "CEOM"].includes(
                  user?.role || ""
                )) && (
                <div className="flex items-center space-x-3 mr-4">
                  {/* Dashboard - Para usuarios con compra completada o roles administrativos */}
                  <motion.button
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (navigationItems.length + 1) * 0.1 }}
                    onClick={() => (window.location.href = "/dashboard")}
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gradient-to-r from-[#166099] to-[#0d4a75] text-white hover:from-[#0d4a75] hover:to-[#083552] transition-all duration-300 shadow-md hover:shadow-lg"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span className="font-semibold text-sm">{t("header.buttons.dashboard")}</span>
                  </motion.button>
                </div>
              )}
          </nav>

          {/* Premium Actions */}
          <div className="hidden lg:flex items-center space-x-6">
            {/* User Avatar with Authentication State */}
            <UserAvatar onLoginClick={onLoginClick} />
          </div>

          {/* Enhanced Mobile Menu Button */}
          <motion.button
            whileHover={{
              scale: 1.1,
            }}
            whileTap={{
              scale: 0.9,
            }}
            className="lg:hidden p-3 text-slate-700 hover:text-amaxoft-blue transition-colors rounded-xl hover:bg-amaxoft-blue/10"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <motion.div
              animate={{
                rotate: isMobileMenuOpen ? 180 : 0,
              }}
              transition={{
                duration: 0.3,
              }}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </motion.div>
          </motion.button>
        </div>

        {/* Enhanced Mobile Menu */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{
              opacity: 0,
              height: 0,
            }}
            animate={{
              opacity: 1,
              height: "auto",
            }}
            exit={{
              opacity: 0,
              height: 0,
            }}
            transition={{
              duration: 0.3,
            }}
            className="lg:hidden border-t border-amaxoft-blue/20 bg-white/95 backdrop-blur-xl rounded-b-2xl shadow-2xl"
          >
            <div className="py-6 space-y-2">
              {navigationItems.map((item, index) => {
                const isActive = activeSection === item.id;
                return (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => {
                      onNavigate(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`block w-full text-left px-6 py-4 transition-all duration-300 rounded-xl mx-2 font-semibold ${
                      isActive
                        ? "text-amaxoft-blue bg-gradient-to-r from-amaxoft-blue/20 to-amaxoft-red/20"
                        : "text-slate-700 hover:text-amaxoft-blue hover:bg-gradient-to-r hover:from-amaxoft-blue/10 hover:to-amaxoft-red/10"
                    }`}
                  >
                    {t(item.labelKey)}
                  </motion.button>
                );
              })}

              {/* Mobile Language Selector */}
              <motion.button
                initial={{
                  opacity: 0,
                  x: -20,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                transition={{
                  delay: navigationItems.length * 0.1,
                }}
                onClick={() => {
                  toggleLanguage();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center justify-between w-full px-6 py-4 text-slate-700 hover:text-amaxoft-blue hover:bg-gradient-to-r hover:from-amaxoft-blue/10 hover:to-amaxoft-red/10 transition-all duration-300 rounded-xl mx-2 font-semibold"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-4 rounded-sm overflow-hidden shadow-sm border border-slate-200">
                    {currentLanguage === "es" ? (
                      <div className="w-full h-full bg-gradient-to-b from-red-500 via-yellow-400 to-red-500 relative">
                        <div className="absolute inset-y-0 left-0 w-1/3 bg-red-500"></div>
                        <div className="absolute inset-y-0 right-0 w-1/3 bg-red-500"></div>
                      </div>
                    ) : (
                      <div className="w-full h-full relative bg-blue-600">
                        <div className="absolute top-0 left-0 w-full h-1/3 bg-red-500"></div>
                        <div className="absolute bottom-0 left-0 w-full h-1/3 bg-red-500"></div>
                        <div className="absolute top-1/3 left-0 w-full h-1/3 bg-white"></div>
                        <div className="absolute top-0 left-0 w-1/4 h-full bg-blue-600"></div>
                        <div className="absolute top-1/4 left-1/4 w-1/12 h-1/12 bg-white rounded-full"></div>
                      </div>
                    )}
                  </div>
                  <span>{t("header.language.switch")}</span>
                </div>
                <span className="text-sm font-bold">
                  {currentLanguage === "es" ? "Español" : "English"}
                </span>
              </motion.button>

              <div className="px-6 py-4 border-t border-amaxoft-blue/20 mt-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold text-slate-600">Métodos de pago:</span>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 amaxoft-gradient-primary rounded-lg flex items-center justify-center shadow-md">
                      <span className="text-white text-xs font-bold">MP</span>
                    </div>
                    <div className="w-8 h-8 amaxoft-gradient-secondary rounded-lg flex items-center justify-center shadow-md">
                      <span className="text-white text-xs font-bold">N</span>
                    </div>
                  </div>
                </div>

                <motion.button
                  whileHover={{
                    scale: 1.02,
                  }}
                  whileTap={{
                    scale: 0.98,
                  }}
                  className="w-full flex items-center justify-center space-x-3 px-6 py-4 text-slate-700 hover:text-amaxoft-blue transition-all duration-300 border border-amaxoft-blue/20 rounded-xl hover:bg-amaxoft-blue/10 mb-4"
                >
                  <Phone size={18} />
                  <span className="font-semibold">{t("footer.directContact")}</span>
                </motion.button>

                <div className="space-y-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      onLoginClick();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full px-6 py-3 rounded-xl font-semibold text-white amaxoft-gradient-primary shadow-lg hover:shadow-xl transition-all text-sm"
                  >
                    {t("header.buttons.login").toUpperCase()}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </header>
  );
};

export default Header;
