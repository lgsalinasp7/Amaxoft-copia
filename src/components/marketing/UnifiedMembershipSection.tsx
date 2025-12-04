"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  CreditCard,
  FileText,
  Clock,
  CheckCircle,
  Download,
  Eye,
  AlertCircle,
  Settings,
  ShoppingCart,
  Plus,
  ArrowRight,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/stores/auth-store";
import PaymentModal from "./PaymentModal";
import QuotationDetailModal from "./QuotationDetailModal";
import { generateQuotationPDF } from "@/lib/generate-quotation-pdf";

interface Quotation {
  id: string;
  number: string;
  date: string;
  membership: string;
  membershipPrice: number;
  plan: string;
  planDiscount: number;
  products: string[];
  services: string[];
  productsSubtotal: number;
  servicesSubtotal: number;
  totalDiscount: number;
  total: number;
  status: "PENDING_AUTHORIZATION" | "AUTHORIZED" | "PAID" | "EXPIRED";
  advisor?: {
    name: string;
    email: string;
  };
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
}

interface MembershipInfo {
  name: string;
  status: "ACTIVA" | "INACTIVA";
  startDate: Date | null;
  endDate: Date | null;
  features: string[];
}

interface UnifiedMembershipSectionProps {
  onNavigate: (sectionId: string) => void;
  className?: string;
}

export default function UnifiedMembershipSection({
  onNavigate,
  className = "",
}: UnifiedMembershipSectionProps) {
  const { isAuthenticated, user } = useAuthStore();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentMembership, setCurrentMembership] = useState<MembershipInfo | null>(null);

  // Cargar cotizaciones del usuario
  const loadUserQuotations = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/quotations/user", {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        console.error("Error fetching quotations:", response.status);
        setQuotations([]);
        return;
      }

      const data = await response.json();

      if (data.success && data.data?.quotations) {
        const transformedQuotations: Quotation[] = data.data.quotations.map((q: any) => {
          const advisorAssignment = q.advisorQuotations?.[0];
          const advisor = advisorAssignment?.advisor;

          const membershipPrice = parseFloat(q.membership?.price || 0);
          const subtotalProducts = parseFloat(q.subtotal || 0);
          const totalDiscount = parseFloat(q.totalDiscount || 0);
          const planDiscount = q.contractPlan?.discount || 0;

          // Calcular subtotal de servicios
          const servicesSubtotal =
            q.quotationServiceItems?.reduce((sum: number, item: any) => {
              return sum + parseFloat(item.totalPrice || 0);
            }, 0) || 0;

          const baseBeforeTax =
            membershipPrice + subtotalProducts + servicesSubtotal - totalDiscount;
          const calculatedTotal = baseBeforeTax + baseBeforeTax * 0.19;

          return {
            id: q.id,
            number: q.consecutiveNumber || q.id,
            date: new Date(q.createdAt).toLocaleDateString("es-CO"),
            membership: q.membership?.name || "Sin membresía",
            membershipPrice: membershipPrice,
            plan: q.contractPlan?.name || "Sin plan",
            planDiscount: planDiscount,
            products: q.quotationItems?.map((item: any) => item.product?.name || "Producto") || [],
            services:
              q.quotationServiceItems?.map((item: any) => item.service?.name || "Servicio") || [],
            productsSubtotal: subtotalProducts,
            servicesSubtotal: servicesSubtotal,
            totalDiscount: totalDiscount,
            total: calculatedTotal,
            status: mapQuotationStatus(q.status),
            advisor: advisor
              ? {
                  name: advisor.user?.name || "Asesor asignado",
                  email: advisor.user?.email || "",
                }
              : undefined,
            clientName: q.clientName || q.user?.name,
            clientEmail: q.clientEmail || q.user?.email,
            clientPhone: q.clientPhone || q.user?.phone,
          };
        });

        setQuotations(transformedQuotations);
      } else {
        setQuotations([]);
      }
    } catch (error) {
      console.error("Error loading quotations:", error);
      setQuotations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMembershipInfo = useCallback(() => {
    if (user?.hasCompletedPurchase) {
      setCurrentMembership({
        name: "BÁSICO",
        status: "ACTIVA",
        startDate: user.purchaseDate ? new Date(user.purchaseDate) : null,
        endDate: user.purchaseDate
          ? new Date(new Date(user.purchaseDate).getTime() + 365 * 24 * 60 * 60 * 1000)
          : null,
        features: [
          "Acceso al Dashboard",
          "Soporte Técnico",
          "Actualizaciones Automáticas",
          "Backup en la Nube",
        ],
      });
    } else {
      setCurrentMembership(null);
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserQuotations();
      loadMembershipInfo();
    }
  }, [isAuthenticated, user, loadUserQuotations, loadMembershipInfo]);

  const mapQuotationStatus = (status: string): Quotation["status"] => {
    switch (status) {
      case "OPEN":
        return "PENDING_AUTHORIZATION";
      case "AUTHORIZED":
        return "AUTHORIZED";
      case "PAID":
        return "PAID";
      case "DISMISSED":
      case "EXPIRED":
        return "EXPIRED";
      default:
        return "PENDING_AUTHORIZATION";
    }
  };

  const handlePayment = (quotation: Quotation) => {
    setSelectedQuotation(quotation);
    setShowPaymentModal(true);
  };

  const handleViewDetail = (quotation: Quotation) => {
    setSelectedQuotation(quotation);
    setShowDetailModal(true);
  };

  const handleDownloadPDF = (quotation: Quotation) => {
    generateQuotationPDF({
      number: quotation.number,
      date: quotation.date,
      membership: quotation.membership,
      membershipPrice: quotation.membershipPrice,
      plan: quotation.plan,
      planDiscount: quotation.planDiscount,
      products: quotation.products,
      productsSubtotal: quotation.productsSubtotal,
      totalDiscount: quotation.totalDiscount,
      total: quotation.total,
      status: quotation.status,
      clientName: quotation.clientName,
      clientEmail: quotation.clientEmail,
      clientPhone: quotation.clientPhone,
      advisor: quotation.advisor,
    });
  };

  const handleAuthorize = (quotation: Quotation) => {
    console.log("Authorizing quotation:", quotation.id);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "AUTHORIZED":
        return "bg-green-100 text-green-800 border-green-200";
      case "PENDING_AUTHORIZATION":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "PAID":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "EXPIRED":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "AUTHORIZED":
        return <CheckCircle className="w-4 h-4" />;
      case "PENDING_AUTHORIZATION":
        return <Clock className="w-4 h-4" />;
      case "PAID":
        return <CheckCircle className="w-4 h-4" />;
      case "EXPIRED":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "AUTHORIZED":
        return "Autorizada - Lista para pagar";
      case "PENDING_AUTHORIZATION":
        return "Esperando autorización con PIN";
      case "PAID":
        return "Pagada";
      case "EXPIRED":
        return "Expirada";
      default:
        return "Desconocido";
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  const hasCompletedPurchase = user?.hasCompletedPurchase || false;

  return (
    <section
      id="gestion-membresia"
      className={`py-20 bg-gradient-to-br from-slate-50 to-blue-50 relative overflow-hidden ${className}`}
    >
      {/* Decoración de fondo */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5"></div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Header de la sección */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-100 to-purple-100 backdrop-blur-sm rounded-full px-4 py-2 mb-4">
            <Settings className="w-5 h-5 text-blue-600" />
            <span className="text-blue-600 font-medium text-sm">Gestión de Membresía</span>
          </div>

          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">
            Gestión de Membresía
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {hasCompletedPurchase
              ? "Administra tu membresía y realiza compras adicionales"
              : "Gestiona tus cotizaciones y realiza tu primera compra"}
          </p>
        </motion.div>

        {/* Tabs de Cotizaciones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-12"
        >
          <Tabs defaultValue="quotations" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl p-1">
              <TabsTrigger value="quotations" className="flex items-center space-x-2">
                <FileText className="w-4 h-4" />
                <span>Cotizaciones</span>
              </TabsTrigger>
              <TabsTrigger value="pending" className="flex items-center space-x-2">
                <Clock className="w-4 h-4" />
                <span>Pagos Pendientes</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>Historial</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="quotations" className="mt-8">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-slate-800">
                    Tus Cotizaciones ({quotations.length}{" "}
                    {quotations.length === 1 ? "abierta" : "abiertas"})
                  </h3>
                </div>

                {loading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Cargando cotizaciones...</p>
                  </div>
                ) : quotations.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                    <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600 mb-4">No tienes cotizaciones abiertas</p>
                    <Button
                      onClick={() => onNavigate("membresia")}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Generar Nueva Cotización
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-6">
                    {quotations.map((quotation) => (
                      <motion.div
                        key={quotation.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                      >
                        <Card className="border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300">
                          <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <CardTitle className="text-lg font-semibold text-slate-800">
                                  {quotation.number}
                                </CardTitle>
                                <Badge
                                  className={`${getStatusColor(quotation.status)} flex items-center space-x-1`}
                                >
                                  {getStatusIcon(quotation.status)}
                                  <span>{getStatusText(quotation.status)}</span>
                                </Badge>
                              </div>
                              <span className="text-sm text-slate-500">
                                Fecha: {quotation.date}
                              </span>
                            </div>
                          </CardHeader>

                          <CardContent className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-medium text-slate-700 mb-2">Detalles:</h4>
                                <div className="space-y-1 text-sm text-slate-600">
                                  {quotation.membership !== "Sin membresía" && (
                                    <p>
                                      📋 {quotation.membership} + {quotation.plan}
                                    </p>
                                  )}
                                  {quotation.products.length > 0 && (
                                    <>
                                      {quotation.products.map((product, index) => (
                                        <p key={`product-${index}`}>📦 {product}</p>
                                      ))}
                                    </>
                                  )}
                                  {quotation.services.length > 0 && (
                                    <>
                                      {quotation.services.map((service, index) => (
                                        <p key={`service-${index}`}>🔧 {service}</p>
                                      ))}
                                    </>
                                  )}
                                </div>
                              </div>

                              <div>
                                <h4 className="font-medium text-slate-700 mb-2">Total:</h4>
                                <p className="text-2xl font-bold text-blue-600">
                                  ${Math.round(quotation.total).toLocaleString("es-CO")}
                                </p>
                              </div>
                            </div>

                            {quotation.advisor && (
                              <div className="bg-slate-50 rounded-lg p-3">
                                <p className="text-sm text-slate-600">
                                  <span className="font-medium">Asesor:</span>{" "}
                                  {quotation.advisor.name} ({quotation.advisor.email})
                                </p>
                              </div>
                            )}

                            <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center space-x-2"
                                onClick={() => handleViewDetail(quotation)}
                              >
                                <Eye className="w-4 h-4" />
                                <span>Ver Detalle</span>
                              </Button>

                              <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center space-x-2"
                                onClick={() => handleDownloadPDF(quotation)}
                              >
                                <Download className="w-4 h-4" />
                                <span>Descargar PDF</span>
                              </Button>

                              {quotation.status === "PENDING_AUTHORIZATION" && (
                                <Button
                                  onClick={() => handleAuthorize(quotation)}
                                  className="flex items-center space-x-2 bg-yellow-600 hover:bg-yellow-700"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  <span>Autorizar con PIN</span>
                                </Button>
                              )}

                              {quotation.status === "AUTHORIZED" && (
                                <Button
                                  onClick={() => handlePayment(quotation)}
                                  className="flex items-center space-x-2 bg-green-600 hover:bg-green-700"
                                >
                                  <CreditCard className="w-4 h-4" />
                                  <span>PAGAR AHORA</span>
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="pending" className="mt-8">
              <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                <Clock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No hay pagos pendientes</p>
              </div>
            </TabsContent>

            <TabsContent value="history" className="mt-8">
              <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                <CheckCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No hay historial de pagos</p>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>

        {/* Sección de Membresía Activa - Solo para usuarios con compra completada */}
        {hasCompletedPurchase && currentMembership && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Info de Membresía */}
              <div className="lg:col-span-2">
                <Card className="shadow-lg rounded-xl border-none bg-white">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                      <CreditCard className="w-6 h-6 text-blue-600" />
                      Tu Membresía Actual
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {currentMembership.name}
                        </h3>
                        <p className="text-sm font-medium text-green-600 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" /> Activa
                        </p>
                      </div>
                      <div className="text-right">
                        {currentMembership.startDate && (
                          <p className="text-sm text-gray-600">
                            Desde: {currentMembership.startDate.toLocaleDateString("es-CO")}
                          </p>
                        )}
                        {currentMembership.endDate && (
                          <p className="text-sm text-gray-600">
                            Hasta: {currentMembership.endDate.toLocaleDateString("es-CO")}
                          </p>
                        )}
                      </div>
                    </div>

                    {currentMembership.features.length > 0 && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-3">
                          Beneficios Incluidos:
                        </h4>
                        <ul className="grid grid-cols-2 gap-2">
                          {currentMembership.features.map((feature, index) => (
                            <li key={index} className="flex items-center gap-2 text-gray-700">
                              <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                              <span className="text-sm">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Acciones Rápidas */}
              <div className="space-y-4">
                {/* Dashboard */}
                <Card className="shadow-lg rounded-xl border-none bg-gradient-to-br from-green-50 to-emerald-50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Settings className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-base font-bold text-gray-900">Dashboard</h3>
                        <p className="text-xs text-gray-600">Panel de control</p>
                      </div>
                      <Button
                        onClick={() => (window.location.href = "/dashboard")}
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Productos */}
                <Card className="shadow-lg rounded-xl border-none bg-gradient-to-br from-purple-50 to-pink-50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <ShoppingCart className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-base font-bold text-gray-900">Productos</h3>
                        <p className="text-xs text-gray-600">Comprar más</p>
                      </div>
                      <Button
                        onClick={() => onNavigate("productos")}
                        size="sm"
                        className="bg-purple-600 hover:bg-purple-700 text-white"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Actualizar */}
                <Card className="shadow-lg rounded-xl border-none bg-gradient-to-br from-yellow-50 to-orange-50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <Star className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-base font-bold text-gray-900">Actualizar</h3>
                        <p className="text-xs text-gray-600">Mejorar membresía</p>
                      </div>
                      <Button
                        onClick={() => onNavigate("membresia")}
                        size="sm"
                        className="bg-yellow-600 hover:bg-yellow-700 text-white"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Servicios */}
                <Card className="shadow-lg rounded-xl border-none bg-gradient-to-br from-blue-50 to-cyan-50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <CreditCard className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-base font-bold text-gray-900">Servicios</h3>
                        <p className="text-xs text-gray-600">Contratar servicios</p>
                      </div>
                      <Button
                        onClick={() => onNavigate("servicios")}
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Modal de Pago */}
      {showPaymentModal && selectedQuotation && (
        <PaymentModal
          quotation={selectedQuotation}
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
        />
      )}

      {/* Modal de Detalle */}
      {showDetailModal && selectedQuotation && (
        <QuotationDetailModal
          quotation={selectedQuotation}
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
        />
      )}
    </section>
  );
}
