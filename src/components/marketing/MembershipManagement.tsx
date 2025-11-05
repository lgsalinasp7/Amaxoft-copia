"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import {
  Crown,
  ShoppingCart,
  CreditCard,
  Settings,
  Plus,
  ArrowRight,
  CheckCircle,
  Clock,
  Star,
} from "lucide-react";

interface MembershipManagementProps {
  onNavigate: (sectionId: string) => void;
}

export default function MembershipManagement({ onNavigate }: MembershipManagementProps) {
  const { user, isAuthenticated } = useAuthStore();
  const [currentMembership, setCurrentMembership] = useState<any>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      // Simular datos de membresía actual
      setCurrentMembership({
        name: user.hasCompletedPurchase ? "BÁSICO" : "Sin Membresía",
        status: user.hasCompletedPurchase ? "ACTIVA" : "INACTIVA",
        startDate: user.purchaseDate || null,
        endDate: user.purchaseDate
          ? new Date(new Date(user.purchaseDate).getTime() + 365 * 24 * 60 * 60 * 1000)
          : null,
        features: user.hasCompletedPurchase
          ? [
              "Acceso al Dashboard",
              "Soporte Técnico",
              "Actualizaciones Automáticas",
              "Backup en la Nube",
            ]
          : [],
      });
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated) {
    return null;
  }

  const handleUpgradeMembership = () => {
    onNavigate("membresia");
  };

  const handleBuyProducts = () => {
    onNavigate("productos");
  };

  const handleManagePayments = () => {
    onNavigate("pago-en-linea");
  };

  return (
    <section
      id="gestion-membresia"
      className="py-16 bg-gradient-to-br from-slate-50 to-blue-50 relative overflow-hidden"
    >
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-8"
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-2">👑 Gestión de Membresía</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Administra tu membresía, compra productos adicionales y gestiona tus pagos
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Estado Actual de Membresía */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-2"
          >
            <Card className="shadow-lg rounded-xl border-none bg-white">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <Crown className="w-6 h-6 text-yellow-600" />
                  Tu Membresía Actual
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {currentMembership ? (
                  <>
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {currentMembership.name}
                        </h3>
                        <p
                          className={`text-sm font-medium ${
                            currentMembership.status === "ACTIVA"
                              ? "text-green-600"
                              : "text-orange-600"
                          } flex items-center gap-1`}
                        >
                          {currentMembership.status === "ACTIVA" ? (
                            <>
                              <CheckCircle className="w-4 h-4" /> Activa
                            </>
                          ) : (
                            <>
                              <Clock className="w-4 h-4" /> Sin Membresía
                            </>
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        {currentMembership.startDate && (
                          <p className="text-sm text-gray-600">
                            Desde:{" "}
                            {new Date(currentMembership.startDate).toLocaleDateString("es-CO")}
                          </p>
                        )}
                        {currentMembership.endDate && (
                          <p className="text-sm text-gray-600">
                            Hasta: {new Date(currentMembership.endDate).toLocaleDateString("es-CO")}
                          </p>
                        )}
                      </div>
                    </div>

                    {currentMembership.features.length > 0 && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-3">
                          Beneficios Incluidos:
                        </h4>
                        <ul className="space-y-2">
                          {currentMembership.features.map((feature: string, index: number) => (
                            <li key={index} className="flex items-center gap-2 text-gray-700">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Cargando información de membresía...</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Acciones Rápidas */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Acceso al Dashboard */}
            {user?.hasCompletedPurchase && (
              <Card className="shadow-lg rounded-xl border-none bg-gradient-to-br from-green-50 to-emerald-50">
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Settings className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Dashboard</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Accede a tu panel de control y gestiona tus proyectos
                    </p>
                    <Button
                      onClick={() => (window.location.href = "/dashboard")}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                    >
                      Ir al Dashboard
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Gestionar Pagos */}
            <Card className="shadow-lg rounded-xl border-none bg-gradient-to-br from-blue-50 to-cyan-50">
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Pago en Línea</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Gestiona tus pagos, cotizaciones y facturas
                  </p>
                  <Button
                    onClick={handleManagePayments}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Gestionar Pagos
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Comprar Productos */}
            <Card className="shadow-lg rounded-xl border-none bg-gradient-to-br from-purple-50 to-pink-50">
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Productos</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Explora y compra productos adicionales
                  </p>
                  <Button
                    onClick={handleBuyProducts}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    Ver Productos
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Actualizar Membresía */}
            <Card className="shadow-lg rounded-xl border-none bg-gradient-to-br from-yellow-50 to-orange-50">
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Actualizar</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Mejora tu membresía o compra servicios adicionales
                  </p>
                  <Button
                    onClick={handleUpgradeMembership}
                    className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
                  >
                    Actualizar Membresía
                    <Plus className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
