"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CheckCircle,
  AlertCircle,
  Building2,
  User,
  Mail,
  CreditCard,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface PaymentQuotation {
  id: string;
  consecutiveNumber: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  grandTotal: string | number;
  status: string;
  paidAt: string | null;
  createdAt: string;
  membership?: {
    name: string;
    price?: number;
  };
  user?: {
    id: string;
    name: string;
    email: string;
  };
  quotationItems?: Array<{
    id: string;
    quantity: number;
    unitPrice: string | number;
    totalPrice: string | number;
    product?: {
      name: string;
      sku: string;
    };
  }>;
  quotationServiceItems?: Array<{
    id: string;
    quantity: number;
    unitPrice: string | number;
    totalPrice: string | number;
    service?: {
      name: string;
    };
  }>;
}

interface ValidatePaymentModalProps {
  quotation: PaymentQuotation;
  isOpen: boolean;
  onClose: () => void;
  onValidated: () => void;
}

export default function ValidatePaymentModal({
  quotation,
  isOpen,
  onClose,
  onValidated,
}: ValidatePaymentModalProps) {
  const [isValidating, setIsValidating] = useState(false);

  const formatCurrency = (amount: number | string) => {
    const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(numAmount);
  };

  // Verificar si contiene producto ADM (tenant)
  const hasADMProduct = quotation.quotationItems?.some(
    (item) => item.product?.sku?.startsWith("ADM")
  );

  const handleValidate = async () => {
    setIsValidating(true);

    try {
      const response = await fetch("/api/payments/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quotationId: quotation.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al validar el pago");
      }

      toast.success("Pago validado exitosamente", {
        description: data.tenantCreated
          ? "Se ha creado el tenant. El cliente puede acceder al dashboard."
          : "El cliente ahora tiene acceso al dashboard.",
      });

      onValidated();
    } catch (error) {
      console.error("Error validating payment:", error);
      toast.error("Error al validar el pago", {
        description:
          error instanceof Error ? error.message : "Error desconocido",
      });
    } finally {
      setIsValidating(false);
    }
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
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#166099] to-[#3698d0] p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Validar Pago
                    </h2>
                    <p className="text-white/80 text-sm">
                      {quotation.consecutiveNumber}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {/* Contenido */}
            <div className="p-6 space-y-6">
              {/* Resumen del pago */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-green-700 font-medium">
                    Monto recibido:
                  </span>
                  <span className="text-2xl font-bold text-green-700">
                    {formatCurrency(quotation.grandTotal)}
                  </span>
                </div>
              </div>

              {/* Info del cliente */}
              <div className="space-y-3">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Cliente
                </h3>
                <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                  <p className="font-medium text-slate-800">
                    {quotation.clientName}
                  </p>
                  <p className="text-sm text-slate-600 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    {quotation.clientEmail}
                  </p>
                </div>
              </div>

              {/* Productos */}
              {quotation.quotationItems &&
                quotation.quotationItems.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      Productos
                    </h3>
                    <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                      {quotation.quotationItems.map((item, index) => (
                        <div
                          key={item.id || index}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-slate-700">
                            {item.product?.name || "Producto"}
                          </span>
                          {item.product?.sku && (
                            <span className="text-slate-400 text-xs">
                              {item.product.sku}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Alerta si contiene ADM */}
              {hasADMProduct && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-800">
                      Producto Empresarial (ADM)
                    </p>
                    <p className="text-sm text-blue-700 mt-1">
                      Al validar este pago, se creara automaticamente un tenant
                      para el cliente. Podras gestionar el tenant desde la
                      seccion &quot;Empresas&quot;.
                    </p>
                  </div>
                </div>
              )}

              {/* Advertencia */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-800">
                    Confirmar validacion
                  </p>
                  <p className="text-sm text-amber-700 mt-1">
                    Al validar este pago, el cliente obtendra acceso inmediato
                    al dashboard y sus productos. Esta accion no se puede
                    deshacer.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-slate-200 p-4 flex justify-end gap-3">
              <Button variant="outline" onClick={onClose} disabled={isValidating}>
                Cancelar
              </Button>
              <Button
                onClick={handleValidate}
                disabled={isValidating}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md"
              >
                {isValidating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Validando...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Validar Pago
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

