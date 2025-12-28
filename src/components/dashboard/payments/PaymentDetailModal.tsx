"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CreditCard,
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Package,
  Building2,
  FileText,
  DollarSign,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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

interface QuotationStatusHistory {
  id: string;
  status: string;
  changedAt: string;
  reason?: string;
  changedByUser?: {
    name: string;
    email: string;
  };
}

interface PaymentDetailModalProps {
  quotation: PaymentQuotation;
  isOpen: boolean;
  onClose: () => void;
  onValidate?: () => void;
}

export default function PaymentDetailModal({
  quotation,
  isOpen,
  onClose,
  onValidate,
}: PaymentDetailModalProps) {
  const [statusHistory, setStatusHistory] = useState<QuotationStatusHistory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const formatCurrency = (amount: number | string) => {
    const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(numAmount);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PAYMENT_VALIDATING":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "PAID":
        return "bg-green-100 text-green-800 border-green-300";
      case "AUTHORIZED":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "PENDING_AUTHORIZATION":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "OPEN":
      case "ASSIGNED":
        return "bg-slate-100 text-slate-800 border-slate-300";
      case "EXPIRED":
      case "DISMISSED":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      OPEN: "Abierta",
      ASSIGNED: "Asignada",
      PENDING_AUTHORIZATION: "Pendiente Autorizacion",
      AUTHORIZED: "Autorizada",
      PAYMENT_VALIDATING: "Pago en Validacion",
      PAID: "Pagada",
      CLOSED: "Cerrada",
      DISMISSED: "Desestimada",
      EXPIRED: "Expirada",
    };
    return statusMap[status] || status;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PAYMENT_VALIDATING":
        return <Clock className="w-4 h-4" />;
      case "PAID":
        return <CheckCircle className="w-4 h-4" />;
      case "AUTHORIZED":
        return <CheckCircle className="w-4 h-4" />;
      case "EXPIRED":
      case "DISMISSED":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  // Cargar historial de estados
  const loadStatusHistory = useCallback(async () => {
    if (!quotation.id) return;

    setLoadingHistory(true);
    try {
      const response = await fetch(`/api/quotations/${quotation.id}/history`);
      if (response.ok) {
        const data = await response.json();
        setStatusHistory(data.data || []);
      }
    } catch (error) {
      console.error("Error loading status history:", error);
    } finally {
      setLoadingHistory(false);
    }
  }, [quotation.id]);

  useEffect(() => {
    if (isOpen) {
      loadStatusHistory();
    }
  }, [isOpen, loadStatusHistory]);

  // Verificar si contiene producto ADM
  const hasADMProduct = quotation.quotationItems?.some(
    (item) => item.product?.sku?.startsWith("ADM")
  );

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
            className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#166099] to-[#3698d0] p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Detalle de Pago
                    </h2>
                    <p className="text-white/80 text-sm flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      {quotation.consecutiveNumber}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    className={`${getStatusColor(quotation.status)} flex items-center gap-1 px-3 py-1`}
                  >
                    {getStatusIcon(quotation.status)}
                    {getStatusText(quotation.status)}
                  </Badge>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>
            </div>

            {/* Contenido con scroll */}
            <div className="overflow-y-auto max-h-[calc(90vh-180px)] p-6 space-y-6">
              {/* Resumen del Pago */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-green-800 flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Resumen del Pago
                  </h3>
                  {quotation.paidAt && (
                    <span className="text-sm text-green-600">
                      Recibido: {formatDate(quotation.paidAt)}
                    </span>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-4xl font-bold text-green-700">
                    {formatCurrency(quotation.grandTotal)}
                  </p>
                  <p className="text-sm text-green-600 mt-1">Total con IVA</p>
                </div>
              </div>

              {/* Alerta para productos ADM */}
              {hasADMProduct && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-800">
                      Producto Empresarial (ADM)
                    </p>
                    <p className="text-sm text-blue-700 mt-1">
                      Esta cotizacion incluye un producto empresarial. Al validar
                      el pago, se creara automaticamente un tenant para el cliente.
                    </p>
                  </div>
                </div>
              )}

              {/* Grid de informacion */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Informacion del Cliente */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-4">
                    <User className="w-5 h-5 text-[#166099]" />
                    Informacion del Cliente
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">
                        Nombre
                      </p>
                      <p className="font-medium text-slate-800">
                        {quotation.clientName}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">
                        Email
                      </p>
                      <p className="text-slate-700 flex items-center gap-1">
                        <Mail className="w-4 h-4 text-slate-400" />
                        {quotation.clientEmail}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">
                        Telefono
                      </p>
                      <p className="text-slate-700 flex items-center gap-1">
                        <Phone className="w-4 h-4 text-slate-400" />
                        {quotation.clientPhone || "No registrado"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Fechas importantes */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-4">
                    <Calendar className="w-5 h-5 text-[#166099]" />
                    Fechas
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">
                        Cotizacion Creada
                      </p>
                      <p className="font-medium text-slate-800">
                        {formatDate(quotation.createdAt)}
                      </p>
                    </div>
                    {quotation.paidAt && (
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wide">
                          Pago Recibido
                        </p>
                        <p className="font-medium text-green-700">
                          {formatDate(quotation.paidAt)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Productos y Servicios */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-slate-50 px-5 py-3 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <Package className="w-5 h-5 text-[#166099]" />
                    Productos y Servicios
                  </h3>
                </div>
                <div className="p-5">
                  {/* Membresia */}
                  {quotation.membership && (
                    <div className="flex items-center justify-between py-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">
                            Membresia {quotation.membership.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Plan anual
                          </p>
                        </div>
                      </div>
                      {quotation.membership.price && (
                        <p className="font-semibold text-slate-800">
                          {formatCurrency(quotation.membership.price)}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Productos */}
                  {quotation.quotationItems &&
                    quotation.quotationItems.length > 0 &&
                    quotation.quotationItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">
                              {item.product?.name || "Producto"}
                            </p>
                            {item.product?.sku && (
                              <p className="text-xs text-slate-500">
                                SKU: {item.product.sku}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-slate-800">
                            {formatCurrency(item.totalPrice)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.quantity} x {formatCurrency(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                    ))}

                  {/* Servicios */}
                  {quotation.quotationServiceItems &&
                    quotation.quotationServiceItems.length > 0 &&
                    quotation.quotationServiceItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-orange-600" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">
                              {item.service?.name || "Servicio"}
                            </p>
                            <p className="text-xs text-slate-500">Servicio</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-slate-800">
                            {formatCurrency(item.totalPrice)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.quantity} x {formatCurrency(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                    ))}

                  {/* Sin productos ni servicios */}
                  {(!quotation.quotationItems ||
                    quotation.quotationItems.length === 0) &&
                    (!quotation.quotationServiceItems ||
                      quotation.quotationServiceItems.length === 0) &&
                    !quotation.membership && (
                      <p className="text-center text-slate-500 py-4">
                        Solo membresia, sin productos adicionales
                      </p>
                    )}
                </div>
              </div>

              {/* Historial de Estados */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-slate-50 px-5 py-3 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-[#166099]" />
                    Historial de Estados
                  </h3>
                </div>
                <div className="p-5">
                  {loadingHistory ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2 className="w-6 h-6 animate-spin text-[#166099]" />
                    </div>
                  ) : statusHistory.length > 0 ? (
                    <div className="space-y-4">
                      {statusHistory.map((history, index) => (
                        <div
                          key={history.id}
                          className="flex items-start gap-4"
                        >
                          {/* Timeline */}
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusColor(history.status)}`}
                            >
                              {getStatusIcon(history.status)}
                            </div>
                            {index < statusHistory.length - 1 && (
                              <div className="w-0.5 h-full min-h-[40px] bg-slate-200 mt-2" />
                            )}
                          </div>
                          {/* Contenido */}
                          <div className="flex-1 pb-4">
                            <div className="flex items-center gap-2">
                              <Badge
                                className={`${getStatusColor(history.status)} text-xs`}
                              >
                                {getStatusText(history.status)}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              {formatDate(history.changedAt)}
                            </p>
                            {history.reason && (
                              <p className="text-sm text-slate-600 mt-1">
                                {history.reason}
                              </p>
                            )}
                            {history.changedByUser && (
                              <p className="text-xs text-slate-400 mt-1">
                                Por: {history.changedByUser.name || history.changedByUser.email}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-slate-500 py-4">
                      No hay historial de estados disponible
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer con acciones */}
            <div className="border-t border-slate-200 p-4 bg-slate-50 flex justify-between items-center">
              <Button variant="outline" onClick={onClose}>
                Cerrar
              </Button>

              {quotation.status === "PAYMENT_VALIDATING" && onValidate && (
                <Button
                  onClick={onValidate}
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Validar Pago
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

