"use client";

import React, { useEffect } from "react";
import { X, FileText, Package, Calendar, User, CreditCard, Percent, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface QuotationDetail {
  id: string;
  number: string;
  date: string;
  membership: string;
  membershipPrice?: number;
  plan: string;
  planDiscount?: number;
  products: string[];
  services?: string[];
  productsSubtotal?: number;
  servicesSubtotal?: number;
  totalDiscount?: number;
  subtotalBeforeTax?: number;
  iva?: number;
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

interface QuotationDetailModalProps {
  quotation: QuotationDetail;
  isOpen: boolean;
  onClose: () => void;
}

export default function QuotationDetailModal({
  quotation,
  isOpen,
  onClose,
}: QuotationDetailModalProps) {
  // Cerrar con ESC
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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

  const getStatusText = (status: string) => {
    switch (status) {
      case "AUTHORIZED":
        return "Autorizada";
      case "PENDING_AUTHORIZATION":
        return "Pendiente de Autorización";
      case "PAID":
        return "Pagada";
      case "EXPIRED":
        return "Expirada";
      default:
        return "Desconocido";
    }
  };

  // Usar valores guardados en BD (ya calculados correctamente)
  const membershipPrice = quotation.membershipPrice || 0;
  const productsSubtotal = quotation.productsSubtotal || 0;
  const servicesSubtotal = quotation.servicesSubtotal || 0;
  const totalDiscount = quotation.totalDiscount || 0;
  // Usar subtotalBeforeTax si viene, sino calcular como fallback para cotizaciones antiguas
  const subtotalBeforeTax =
    quotation.subtotalBeforeTax !== undefined
      ? quotation.subtotalBeforeTax
      : membershipPrice + productsSubtotal + servicesSubtotal - totalDiscount;
  // Usar IVA guardado si viene, sino calcular como fallback
  const iva = quotation.iva !== undefined ? quotation.iva : subtotalBeforeTax * 0.19;

  return (
    <div className="fixed inset-0 z-[9999]">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60" onClick={onClose} />

      {/* Modal Container */}
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          {/* Modal Content */}
          <div
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="p-6 rounded-t-2xl"
              style={{ background: "linear-gradient(to right, #166099, #0d4a75)" }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">{quotation.number}</h2>
                    <p className="text-white/80 text-sm">Detalle de Cotización</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="text-white hover:bg-white/20 rounded-full"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
              {/* Estado y Fecha */}
              <div className="flex items-center justify-between">
                <Badge className={`${getStatusColor(quotation.status)} px-3 py-1`}>
                  {getStatusText(quotation.status)}
                </Badge>
                <div className="flex items-center space-x-2 text-slate-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">{quotation.date}</span>
                </div>
              </div>

              {/* Información del Cliente */}
              {(quotation.clientName || quotation.clientEmail) && (
                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <User className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-slate-800">Información del Cliente</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {quotation.clientName && (
                      <div>
                        <span className="text-slate-500">Nombre:</span>
                        <p className="font-medium text-slate-800">{quotation.clientName}</p>
                      </div>
                    )}
                    {quotation.clientEmail && (
                      <div>
                        <span className="text-slate-500">Email:</span>
                        <p className="font-medium text-slate-800">{quotation.clientEmail}</p>
                      </div>
                    )}
                    {quotation.clientPhone && (
                      <div>
                        <span className="text-slate-500">Teléfono:</span>
                        <p className="font-medium text-slate-800">{quotation.clientPhone}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Membresía y Plan */}
              <div className="bg-gradient-to-r from-blue-50 to-red-50 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold text-slate-800">Membresía y Plan</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-slate-800">Membresía {quotation.membership}</p>
                      <p className="text-xs text-slate-500">Acceso a la plataforma</p>
                    </div>
                    <span className="font-bold text-blue-600">
                      ${membershipPrice.toLocaleString("es-CO")}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-slate-800">{quotation.plan}</p>
                      <p className="text-xs text-slate-500">Duración del contrato</p>
                    </div>
                    {quotation.planDiscount && quotation.planDiscount > 0 && (
                      <Badge variant="outline" className="text-green-600 border-green-200">
                        -{quotation.planDiscount}% descuento
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Productos */}
              {quotation.products.length > 0 && (
                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Package className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-slate-800">Productos Incluidos</h3>
                  </div>
                  <div className="space-y-2">
                    {quotation.products.map((product, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-3 p-2 bg-white rounded-lg"
                      >
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Package className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="text-slate-700">{product}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Servicios */}
              {quotation.services && quotation.services.length > 0 && (
                <div className="bg-orange-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <svg
                      className="w-5 h-5 text-orange-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <h3 className="font-semibold text-slate-800">Servicios Incluidos</h3>
                  </div>
                  <div className="space-y-2">
                    {quotation.services.map((service, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-3 p-2 bg-white rounded-lg"
                      >
                        <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-orange-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                          </svg>
                        </div>
                        <span className="text-slate-700">{service}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Asesor */}
              {quotation.advisor && (
                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <User className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-slate-800">Asesor Asignado</h3>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      {quotation.advisor.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{quotation.advisor.name}</p>
                      <p className="text-sm text-slate-500">{quotation.advisor.email}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Resumen de Precios */}
              <div className="bg-slate-900 text-white rounded-xl p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <CreditCard className="w-5 h-5" />
                  <h3 className="font-semibold">Resumen de Precios</h3>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Membresía {quotation.membership}</span>
                    <span>${membershipPrice.toLocaleString("es-CO")}</span>
                  </div>

                  {productsSubtotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Subtotal Productos</span>
                      <span>${productsSubtotal.toLocaleString("es-CO")}</span>
                    </div>
                  )}

                  {totalDiscount > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span className="flex items-center space-x-1">
                        <Percent className="w-4 h-4" />
                        <span>Descuentos</span>
                      </span>
                      <span>-${totalDiscount.toLocaleString("es-CO")}</span>
                    </div>
                  )}

                  <div className="border-t border-slate-700 pt-3 flex justify-between">
                    <span className="text-slate-400">Subtotal</span>
                    <span>${subtotalBeforeTax.toLocaleString("es-CO")}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">IVA (19%)</span>
                    <span>${Math.round(iva).toLocaleString("es-CO")}</span>
                  </div>

                  <div className="border-t border-slate-700 pt-3 flex justify-between text-lg font-bold">
                    <span>TOTAL A PAGAR</span>
                    <span className="text-green-400">
                      ${Math.round(quotation.total).toLocaleString("es-CO")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-white border-t border-slate-200 p-4 rounded-b-2xl">
              <Button onClick={onClose} className="w-full bg-blue-600 hover:bg-blue-700">
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
