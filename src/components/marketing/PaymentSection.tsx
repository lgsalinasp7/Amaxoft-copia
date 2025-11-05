"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CreditCard, FileText, Clock, CheckCircle, Download, Eye, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/stores/auth-store";
import PaymentModal from "./PaymentModal";

interface Quotation {
  id: string;
  number: string;
  date: string;
  membership: string;
  plan: string;
  products: string[];
  total: number;
  status: "PENDING_AUTHORIZATION" | "AUTHORIZED" | "PAID" | "EXPIRED";
  advisor?: {
    name: string;
    email: string;
  };
}

interface PaymentSectionProps {
  className?: string;
}

export default function PaymentSection({ className = "" }: PaymentSectionProps) {
  const { isAuthenticated, user } = useAuthStore();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Cargar cotizaciones del usuario
  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserQuotations();
    }
  }, [isAuthenticated, user]);

  const loadUserQuotations = async () => {
    try {
      setLoading(true);

      // Simular carga de cotizaciones desde localStorage o API
      const storedQuotation = localStorage.getItem("quotation_basico");
      if (storedQuotation) {
        const quotationData = JSON.parse(storedQuotation);

        // Crear cotización basada en los datos almacenados
        const quotation: Quotation = {
          id: "COT-2025-00123",
          number: "COT-2025-00123",
          date: new Date().toLocaleDateString("es-CO"),
          membership: "BÁSICO",
          plan: quotationData.selectedContractPlan?.name || "Plan 3",
          products: quotationData.selectedProducts?.map((p: any) => p.name) || [],
          total: 1222725, // Total calculado anteriormente
          status: "AUTHORIZED",
          advisor: {
            name: "Juan Pérez",
            email: "juan@amaxoft.com",
          },
        };

        setQuotations([quotation]);
      }
    } catch (error) {
      console.error("Error loading quotations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = (quotation: Quotation) => {
    setSelectedQuotation(quotation);
    setShowPaymentModal(true);
  };

  const handleAuthorize = (quotation: Quotation) => {
    // Lógica para autorizar con PIN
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

  return (
    <section
      id="pago-en-linea"
      className={`py-20 bg-gradient-to-br from-slate-50 to-blue-50 relative overflow-hidden ${className}`}
    >
      {/* Decoración de fondo */}
      <div className="absolute inset-0 bg-gradient-to-br from-amaxoft-blue/5 to-amaxoft-red/5"></div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-amaxoft-blue/20 to-amaxoft-red/20 backdrop-blur-sm rounded-full px-4 py-2 mb-4">
            <CreditCard className="w-5 h-5 text-amaxoft-blue" />
            <span className="text-amaxoft-blue font-medium text-sm">Pago en Línea</span>
          </div>

          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">💳 Pago en Línea</h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Gestiona tus cotizaciones y realiza pagos de forma segura
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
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
                    📋 Tus Cotizaciones ({quotations.length} activas)
                  </h3>
                </div>

                {loading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amaxoft-blue mx-auto mb-4"></div>
                    <p className="text-slate-600">Cargando cotizaciones...</p>
                  </div>
                ) : quotations.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600">No tienes cotizaciones activas</p>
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
                                  <p>
                                    📦 {quotation.membership} + {quotation.plan}
                                  </p>
                                  {quotation.products.map((product, index) => (
                                    <p key={index}>📦 {product}</p>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h4 className="font-medium text-slate-700 mb-2">Total:</h4>
                                <p className="text-2xl font-bold text-amaxoft-blue">
                                  ${quotation.total.toLocaleString("es-CO")}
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
                              >
                                <Eye className="w-4 h-4" />
                                <span>Ver Detalle</span>
                              </Button>

                              <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center space-x-2"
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
              <div className="text-center py-12">
                <Clock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No hay pagos pendientes</p>
              </div>
            </TabsContent>

            <TabsContent value="history" className="mt-8">
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No hay historial de pagos</p>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

      {/* Modal de Pago */}
      {showPaymentModal && selectedQuotation && (
        <PaymentModal
          quotation={selectedQuotation}
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </section>
  );
}
