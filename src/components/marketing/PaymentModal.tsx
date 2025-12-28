"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CreditCard,
  Shield,
  CheckCircle,
  Download,
  Mail,
  Phone,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { MercadoPagoBrick } from "@/components/payments/MercadoPagoBrick";
import { FEATURE_FLAGS } from "@/lib/config";

interface Quotation {
  id: string;
  number: string;
  date: string;
  membership: string;
  plan: string;
  products: string[];
  total: number;
  status: string;
  advisor?: {
    name: string;
    email: string;
  };
}

interface PaymentModalProps {
  quotation: Quotation;
  isOpen: boolean;
  onClose: () => void;
}

export default function PaymentModal({ quotation, isOpen, onClose }: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState("credit");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [cardData, setCardData] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });

  // Verificar si Mercado Pago real está habilitado
  const useRealMercadoPago = FEATURE_FLAGS.USE_REAL_MERCADOPAGO;
  const isCardPayment = paymentMethod === "credit" || paymentMethod === "debit";

  // Debug: Verificar valores en consola
  useEffect(() => {
    console.log("🔍 PaymentModal Debug:", {
      useRealMercadoPago,
      isCardPayment,
      paymentMethod,
      FEATURE_FLAGS_USE_REAL_MERCADOPAGO: FEATURE_FLAGS.USE_REAL_MERCADOPAGO,
      NEXT_PUBLIC_USE_REAL_MERCADOPAGO: process.env.NEXT_PUBLIC_USE_REAL_MERCADOPAGO,
      USE_REAL_MERCADOPAGO: process.env.USE_REAL_MERCADOPAGO,
      NODE_ENV: process.env.NODE_ENV,
    });
  }, [useRealMercadoPago, isCardPayment, paymentMethod]);

  // Handler para éxito del Payment Brick
  const handlePaymentSuccess = async (paymentId: string) => {
    setIsProcessing(false);
    setPaymentSuccess(true);

    toast.success("Pago recibido exitosamente", {
      description:
        "Tu pago ha sido recibido y esta siendo procesado. Nuestro equipo validara el pago pronto.",
    });

    // Actualizar estado en el backend (status = PAYMENT_VALIDATING)
    try {
      await fetch("/api/payments/complete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quotationId: quotation.id,
          paymentId,
        }),
      });
    } catch (error) {
      console.error("Error updating payment status:", error);
    }

    // NO recargar automaticamente - el usuario cierra manualmente con el boton "Continuar"
  };

  // Handler para continuar después del pago exitoso
  const handleContinueAfterPayment = () => {
    handleClose();
    window.location.reload();
  };

  // Handler para error del Payment Brick
  const handlePaymentError = (error: Error) => {
    console.error("Error procesando pago:", error);
    setIsProcessing(false);

    toast.error("Error procesando el pago", {
      description: error.message || "Por favor, intenta nuevamente",
    });
  };

  // Handler legacy para pagos simulados (cuando no se usa Brick)
  const handlePayment = async () => {
    setIsProcessing(true);

    try {
      // Simular procesamiento de pago con Mercado Pago
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // Llamar al endpoint para completar el pago
      const response = await fetch("/api/payments/complete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quotationId: quotation.id,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setIsProcessing(false);
        setPaymentSuccess(true);
        toast.success("Pago recibido exitosamente", {
          description:
            "Tu pago ha sido recibido y esta siendo procesado. Nuestro equipo validara el pago pronto.",
        });

        // NO recargar automaticamente - el usuario cierra manualmente con el boton "Continuar"
      } else {
        throw new Error(data.error || "Error procesando el pago");
      }
    } catch (error) {
      console.error("Error procesando pago:", error);
      setIsProcessing(false);
      toast.error("Error procesando el pago", {
        description: error instanceof Error ? error.message : "Error desconocido",
      });
    }
  };

  const handleClose = () => {
    setPaymentSuccess(false);
    setCardData({ number: "", expiry: "", cvv: "", name: "" });
    onClose();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const calculateSubtotal = () => {
    return Math.round(quotation.total / 1.19); // Sin IVA
  };

  const calculateIVA = () => {
    return quotation.total - calculateSubtotal();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-slate-200 rounded-t-2xl px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-amaxoft-blue to-amaxoft-red rounded-lg flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">💳 Pagar con Mercado Pago</h2>
                    <p className="text-sm text-slate-600">Cotización: {quotation.number}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleClose}
                  className="text-slate-500 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="p-6">
              {!paymentSuccess ? (
                <div className="grid lg:grid-cols-2 gap-8">
                  {/* Resumen del Pago */}
                  <div className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg font-semibold text-slate-800">
                          Resumen del Pago
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Cliente:</span>
                            <span className="font-medium">Juan Pérez González</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Membresía:</span>
                            <span className="font-medium">{quotation.membership}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Plan:</span>
                            <span className="font-medium">{quotation.plan}</span>
                          </div>
                        </div>

                        <div className="border-t border-slate-200 pt-4">
                          <h4 className="font-medium text-slate-700 mb-3">Detalles:</h4>
                          <div className="space-y-1 text-sm">
                            {quotation.products.map((product, index) => (
                              <div key={index} className="flex justify-between">
                                <span className="text-slate-600">• {product}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="border-t border-slate-200 pt-4 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Subtotal:</span>
                            <span className="font-medium">
                              {formatCurrency(calculateSubtotal())}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">IVA (19%):</span>
                            <span className="font-medium">{formatCurrency(calculateIVA())}</span>
                          </div>
                          <div className="flex justify-between text-lg font-bold text-amaxoft-blue border-t border-slate-200 pt-2">
                            <span>Total a Pagar:</span>
                            <span>{formatCurrency(quotation.total)}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Información de Seguridad */}
                    <Card className="bg-green-50 border-green-200">
                      <CardContent className="pt-6">
                        <div className="flex items-start space-x-3">
                          <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                          <div>
                            <h4 className="font-medium text-green-800 mb-1">Pago Seguro</h4>
                            <p className="text-sm text-green-700">
                              🔒 Pago seguro procesado por Mercado Pago
                              <br />
                              🛡️ Tus datos están protegidos
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Formulario de Pago */}
                  <div className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg font-semibold text-slate-800">
                          Elige tu método de pago
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <RadioGroup
                          value={paymentMethod}
                          onValueChange={setPaymentMethod}
                          className="space-y-4"
                        >
                          <div className="flex items-center space-x-3 p-3 border border-slate-200 rounded-lg hover:border-amaxoft-blue/50 transition-colors">
                            <RadioGroupItem value="credit" id="credit" />
                            <Label
                              htmlFor="credit"
                              className="flex items-center space-x-2 cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4" />
                              <span>💳 Tarjeta de crédito</span>
                            </Label>
                          </div>

                          <div className="flex items-center space-x-3 p-3 border border-slate-200 rounded-lg hover:border-amaxoft-blue/50 transition-colors">
                            <RadioGroupItem value="debit" id="debit" />
                            <Label
                              htmlFor="debit"
                              className="flex items-center space-x-2 cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4" />
                              <span>💳 Tarjeta de débito</span>
                            </Label>
                          </div>

                          <div className="flex items-center space-x-3 p-3 border border-slate-200 rounded-lg hover:border-amaxoft-blue/50 transition-colors">
                            <RadioGroupItem value="pse" id="pse" />
                            <Label
                              htmlFor="pse"
                              className="flex items-center space-x-2 cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4" />
                              <span>🏦 PSE (Débito bancario)</span>
                            </Label>
                          </div>

                          <div className="flex items-center space-x-3 p-3 border border-slate-200 rounded-lg hover:border-amaxoft-blue/50 transition-colors">
                            <RadioGroupItem value="cash" id="cash" />
                            <Label
                              htmlFor="cash"
                              className="flex items-center space-x-2 cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4" />
                              <span>💰 Efectivo (Efecty, Baloto, etc.)</span>
                            </Label>
                          </div>

                          <div className="flex items-center space-x-3 p-3 border border-slate-200 rounded-lg hover:border-amaxoft-blue/50 transition-colors">
                            <RadioGroupItem value="mercado" id="mercado" />
                            <Label
                              htmlFor="mercado"
                              className="flex items-center space-x-2 cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4" />
                              <span>📱 Mercado Crédito</span>
                            </Label>
                          </div>
                        </RadioGroup>
                      </CardContent>
                    </Card>

                    {/* Payment Brick o Formulario Manual */}
                    {(paymentMethod === "credit" || paymentMethod === "debit") && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg font-semibold text-slate-800">
                            {useRealMercadoPago
                              ? "Información de Pago"
                              : "Información de la Tarjeta (Simulación)"}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {useRealMercadoPago ? (
                            // Payment Brick de Mercado Pago
                            <MercadoPagoBrick
                              amount={quotation.total}
                              quotationId={quotation.id}
                              onSuccess={handlePaymentSuccess}
                              onError={handlePaymentError}
                            />
                          ) : (
                            // Formulario manual (simulación o fallback)
                            <>
                              <div>
                                <Label htmlFor="cardNumber">Número de tarjeta</Label>
                                <Input
                                  id="cardNumber"
                                  placeholder="1234 5678 9012 3456"
                                  value={cardData.number}
                                  onChange={(e) =>
                                    setCardData({ ...cardData, number: e.target.value })
                                  }
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label htmlFor="expiry">Vencimiento</Label>
                                  <Input
                                    id="expiry"
                                    placeholder="MM/AA"
                                    value={cardData.expiry}
                                    onChange={(e) =>
                                      setCardData({ ...cardData, expiry: e.target.value })
                                    }
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="cvv">CVV</Label>
                                  <Input
                                    id="cvv"
                                    placeholder="123"
                                    value={cardData.cvv}
                                    onChange={(e) =>
                                      setCardData({ ...cardData, cvv: e.target.value })
                                    }
                                  />
                                </div>
                              </div>

                              <div>
                                <Label htmlFor="cardName">Nombre en la tarjeta</Label>
                                <Input
                                  id="cardName"
                                  placeholder="Juan Pérez González"
                                  value={cardData.name}
                                  onChange={(e) =>
                                    setCardData({ ...cardData, name: e.target.value })
                                  }
                                />
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    {/* Botones de Acción */}
                    {/* Solo mostrar botones si NO es pago real con tarjeta (el Brick tiene su propio botón) */}
                    {!(useRealMercadoPago && isCardPayment) && (
                      <div className="flex space-x-3">
                        <Button variant="outline" onClick={handleClose} className="flex-1">
                          Cancelar
                        </Button>
                        <Button
                          onClick={handlePayment}
                          disabled={isProcessing}
                          className="flex-1 bg-gradient-to-r from-[#166099] to-[#cc131c] text-white font-semibold hover:from-[#124d7a] hover:to-[#a01018] disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all duration-200"
                        >
                          {isProcessing ? (
                            <div className="flex items-center space-x-2">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              <span className="text-white">Procesando...</span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2 text-white">
                              <CreditCard className="w-4 h-4" />
                              <span className="text-white font-medium">
                                Proceder con Mercado Pago
                              </span>
                            </div>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Pantalla de Pago Recibido - En Validacion */
                <div className="text-center py-8">
                  {/* Icono de exito con animacion */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg"
                    style={{
                      background: "linear-gradient(135deg, #16a34a 0%, #22c55e 100%)",
                    }}
                  >
                    <CheckCircle className="w-10 h-10 text-white" />
                  </motion.div>

                  <h3 className="text-2xl font-bold text-green-700 mb-2">
                    Pago Recibido Exitosamente
                  </h3>

                  <p className="text-lg text-slate-600 mb-6">
                    Tu pago de{" "}
                    <span className="font-bold text-[#166099]">
                      {formatCurrency(quotation.total)}
                    </span>{" "}
                    ha sido procesado correctamente.
                  </p>

                  {/* Card de estado de validacion */}
                  <div className="bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 border-2 border-amber-200 rounded-xl p-6 mb-6 mx-auto max-w-md">
                    <div className="flex items-center justify-center space-x-2 mb-3">
                      <Clock className="w-5 h-5 text-amber-600 animate-pulse" />
                      <h4 className="font-semibold text-amber-800">Pago en Validacion</h4>
                    </div>
                    <p className="text-sm text-amber-700">
                      Nuestro equipo esta validando tu pago. Este proceso puede tomar unas horas. Te
                      notificaremos por email cuando este listo.
                    </p>
                  </div>

                  {/* Proximos pasos */}
                  <div className="bg-slate-50 rounded-xl p-6 mb-8 text-left max-w-md mx-auto">
                    <h4 className="font-semibold text-slate-800 mb-4 flex items-center">
                      <span className="w-6 h-6 bg-[#166099] text-white rounded-full flex items-center justify-center text-xs mr-2">
                        i
                      </span>
                      Proximos pasos:
                    </h4>
                    <div className="space-y-3 text-sm text-slate-600">
                      <div className="flex items-start space-x-3">
                        <span className="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                          1
                        </span>
                        <p>Tu asesor validara el pago en las proximas horas</p>
                      </div>
                      <div className="flex items-start space-x-3">
                        <span className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                          2
                        </span>
                        <p>Recibiras un email de confirmacion con tu factura electronica</p>
                      </div>
                      <div className="flex items-start space-x-3">
                        <span className="w-5 h-5 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                          3
                        </span>
                        <p>Se habilitara el acceso a tu dashboard y productos</p>
                      </div>
                    </div>
                  </div>

                  {/* Botones de accion */}
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button
                      variant="outline"
                      className="flex items-center space-x-2 border-slate-300 hover:border-[#166099] hover:text-[#166099]"
                    >
                      <Download className="w-4 h-4" />
                      <span>Descargar Comprobante</span>
                    </Button>

                    <Button
                      variant="outline"
                      className="flex items-center space-x-2 border-slate-300 hover:border-[#166099] hover:text-[#166099]"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Enviar por Email</span>
                    </Button>

                    {/* Boton principal "Continuar" */}
                    <Button
                      onClick={handleContinueAfterPayment}
                      className="bg-gradient-to-r from-[#166099] to-[#cc131c] hover:from-[#124d7a] hover:to-[#a01018] text-white font-semibold shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      <span>Continuar</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
