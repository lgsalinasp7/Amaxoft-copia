"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  Eye,
  FileText,
  Loader2,
  User,
  Mail,
  Phone,
  Calendar,
  Package,
  Building2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface QuotationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  quotationId: string | null;
}

export default function QuotationDetailModal({
  isOpen,
  onClose,
  quotationId,
}: QuotationDetailModalProps) {
  const [quotation, setQuotation] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadQuotation = useCallback(async () => {
    if (!quotationId) return;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/quotations/${quotationId}`);
      if (!response.ok) {
        throw new Error("Error al cargar cotización");
      }

      const result = await response.json();
      setQuotation(result.data || result);
    } catch (err: any) {
      setError(err.message || "Error al cargar cotización");
    } finally {
      setIsLoading(false);
    }
  }, [quotationId]);

  useEffect(() => {
    if (isOpen && quotationId) {
      loadQuotation();
    }
  }, [isOpen, quotationId, loadQuotation]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-[#166099] to-[#3698d0] p-6 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <Eye className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Detalle de Cotización</h2>
                  <p className="text-sm text-white/80">
                    {quotation?.consecutiveNumber || "Cargando..."}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 transition-colors text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#166099]" />
              </div>
            ) : quotation ? (
              <div className="space-y-6">
                {/* Información del cliente */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Información del Cliente
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Nombre</label>
                      <p className="text-sm text-gray-900">{quotation.clientName || "N/A"}</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        Email
                      </label>
                      <p className="text-sm text-gray-900">{quotation.clientEmail || "N/A"}</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        Teléfono
                      </label>
                      <p className="text-sm text-gray-900">{quotation.clientPhone || "N/A"}</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Fecha
                      </label>
                      <p className="text-sm text-gray-900">{formatDate(quotation.createdAt)}</p>
                    </div>
                  </div>
                </div>

                {/* Membresía y Plan */}
                {(quotation.membership || quotation.contractPlan) && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      Membresía y Plan
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {quotation.membership && (
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">
                            Membresía
                          </label>
                          <p className="text-sm text-gray-900">{quotation.membership.name}</p>
                        </div>
                      )}
                      {quotation.contractPlan && (
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">
                            Plan
                          </label>
                          <p className="text-sm text-gray-900">{quotation.contractPlan.name}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Servicios */}
                {quotation.quotationServiceItems && quotation.quotationServiceItems.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      Servicios
                    </h3>
                    <div className="space-y-2">
                      {quotation.quotationServiceItems.map((item: any, index: number) => (
                        <div
                          key={index}
                          className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                        >
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {item.service?.name || "Servicio"}
                            </p>
                            <p className="text-xs text-gray-500">Cantidad: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-semibold text-gray-900">
                            {formatCurrency(item.totalPrice)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Totales */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Resumen Financiero</h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    {/* Membresía si existe */}
                    {quotation.membership && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Membresía {quotation.membership.name}</span>
                        <span className="text-gray-900">
                          {formatCurrency(
                            parseFloat(quotation.membership.price?.toString() || "0")
                          )}
                        </span>
                      </div>
                    )}
                    {/* Subtotal de productos y servicios */}
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal Productos y Servicios</span>
                      <span className="text-gray-900">
                        {formatCurrency(parseFloat(quotation.subtotal?.toString() || "0"))}
                      </span>
                    </div>
                    {/* Descuentos */}
                    {quotation.totalDiscount &&
                      parseFloat(quotation.totalDiscount.toString()) > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Descuentos</span>
                          <span className="text-green-600">
                            -{formatCurrency(parseFloat(quotation.totalDiscount.toString()))}
                          </span>
                        </div>
                      )}
                    {/* Subtotal antes de impuestos */}
                    <div className="flex justify-between text-sm border-t border-gray-300 pt-2">
                      <span className="text-gray-600 font-medium">Subtotal antes de impuestos</span>
                      <span className="text-gray-900 font-medium">
                        {formatCurrency(
                          quotation.membership
                            ? parseFloat(quotation.membership.price?.toString() || "0") +
                                parseFloat(quotation.finalTotal?.toString() || "0")
                            : parseFloat(quotation.finalTotal?.toString() || "0")
                        )}
                      </span>
                    </div>
                    {/* IVA */}
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">IVA (19%)</span>
                      <span className="text-gray-900">
                        {formatCurrency(parseFloat(quotation.taxAmount?.toString() || "0"))}
                      </span>
                    </div>
                    {/* Total final */}
                    <div className="border-t border-gray-300 pt-2 flex justify-between">
                      <span className="font-semibold text-gray-900">Total a Pagar</span>
                      <span className="font-bold text-lg text-[#166099]">
                        {formatCurrency(
                          parseFloat(
                            quotation.grandTotal?.toString() ||
                              quotation.finalTotal?.toString() ||
                              "0"
                          )
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Estado y Asesor */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Estado</label>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                      {quotation.status}
                    </span>
                  </div>
                  {quotation.advisorQuotations?.[0]?.advisor && (
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">
                        Asesor Asignado
                      </label>
                      <p className="text-sm text-gray-900">
                        {quotation.advisorQuotations[0].advisor.user?.name || "N/A"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p>No se pudo cargar la información de la cotización</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex items-center justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cerrar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
