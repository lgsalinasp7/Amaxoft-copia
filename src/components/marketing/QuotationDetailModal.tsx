"use client";

import React, { useEffect, memo, useCallback } from "react";
import { X, FileText, Package, Calendar, User, CreditCard, Percent, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface QuotationDetail {
  id: string;
  number: string;
  consecutiveNumber?: string; // Código consecutivo de la cotización (ej: COT-000001)
  date: string;
  membership: string;
  membershipPrice?: number;
  membershipDiscountPercent?: number;
  plan: string;
  planDiscount?: number;
  products: Array<{ name: string; price: number }> | string[];
  services?: Array<{ name: string; price: number; quantity?: number; unit?: string }> | string[];
  productsSubtotal?: number;
  servicesSubtotal?: number;
  membershipDiscount?: number;
  contractDiscount?: number;
  totalDiscount?: number;
  subtotalBeforeTax?: number;
  iva?: number;
  total: number;
  status: "PENDING_AUTHORIZATION" | "AUTHORIZED" | "PAYMENT_VALIDATING" | "PAID" | "EXPIRED";
  advisor?: {
    name: string;
    email: string;
  };
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  clientCustomId?: string;
}

interface QuotationDetailModalProps {
  quotation: QuotationDetail;
  isOpen: boolean;
  onClose: () => void;
}

function QuotationDetailModal({ quotation, isOpen, onClose }: QuotationDetailModalProps) {
  // Cerrar con ESC - usar useCallback para estabilizar la función
  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";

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
  const membershipDiscount = quotation.membershipDiscount || 0;
  const contractDiscount = quotation.contractDiscount || 0;
  const totalDiscount = quotation.totalDiscount || 0;
  // Usar subtotalBeforeTax si viene, sino calcular como fallback para cotizaciones antiguas
  const subtotalBeforeTax =
    quotation.subtotalBeforeTax !== undefined
      ? quotation.subtotalBeforeTax
      : membershipPrice + productsSubtotal + servicesSubtotal - totalDiscount;
  // Usar IVA guardado si viene, sino calcular como fallback
  const iva = quotation.iva !== undefined ? quotation.iva : subtotalBeforeTax * 0.19;

  // Helper para formatear moneda
  const formatCOP = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Helper para obtener etiqueta de unidad de servicio
  const getServiceUnitLabel = (pricingType?: string) => {
    return pricingType === "PER_UNIT" ? "COP/Unidad" : "COP/mes";
  };

  // Verificar si products/services son arrays de objetos o strings
  const productsList =
    Array.isArray(quotation.products) && quotation.products.length > 0
      ? typeof quotation.products[0] === "string"
        ? (quotation.products as string[]).map((p: string) => ({ name: p, price: 0 }))
        : (quotation.products as Array<{ name: string; price: number }>)
      : [];

  const servicesList =
    quotation.services && Array.isArray(quotation.services) && quotation.services.length > 0
      ? typeof quotation.services[0] === "string"
        ? (quotation.services as string[]).map((s: string) => ({
            name: s,
            price: 0,
            quantity: 1,
            unit: "COP/mes",
          }))
        : (quotation.services as Array<{
            name: string;
            price: number;
            quantity?: number;
            unit?: string;
          }>)
      : [];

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
                    <h2 className="text-xl font-bold text-white">
                      {quotation.consecutiveNumber || quotation.number}
                    </h2>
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
                    {quotation.clientCustomId && (
                      <div>
                        <span className="text-slate-500">Código:</span>
                        <p className="font-medium text-slate-800">{quotation.clientCustomId}</p>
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

              {/* Resumen de Precios - Estructura igual a QuotationTab */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                <h4 className="text-xl font-bold text-slate-800 mb-4">Resumen de Precios</h4>

                {/* Tabla tipo Excel con alineación perfecta */}
                <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                  {/* Header de la tabla */}
                  <div className="grid grid-cols-2 bg-slate-50 border-b border-slate-200">
                    <div className="px-4 py-3 font-semibold text-slate-700 text-sm">Concepto</div>
                    <div className="px-4 py-3 font-semibold text-slate-700 text-sm text-right">
                      Valor
                    </div>
                  </div>

                  {/* 1. Membresía - Solo mostrar si hay membresía */}
                  {membershipPrice > 0 && (
                    <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50">
                      <div className="px-4 py-3 text-slate-700 text-sm">
                        Membresía {quotation.membership} COP/año (desc.{" "}
                        {quotation.membershipDiscountPercent || 0}%)
                      </div>
                      <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
                        {formatCOP(membershipPrice)}
                      </div>
                    </div>
                  )}

                  {/* 2. Plan de Contrato (solo si existe) */}
                  {quotation.plan && quotation.plan !== "Sin plan" && (
                    <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50">
                      <div className="px-4 py-3 text-slate-700 text-sm">
                        Plan: {quotation.plan} (Desc. {quotation.planDiscount || 0}%)
                      </div>
                      <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">-</div>
                    </div>
                  )}

                  {/* 3. Productos */}
                  {productsList.length > 0 && (
                    <>
                      {productsList.map((product, index) => (
                        <div
                          key={index}
                          className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50"
                        >
                          <div className="px-4 py-3 text-slate-600 text-sm pl-6">
                            • Producto: {product.name} COP/mes
                          </div>
                          <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
                            {formatCOP(product.price || 0)}
                          </div>
                        </div>
                      ))}
                      <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
                        <div className="px-4 py-3 text-slate-700 text-sm font-medium">
                          Subtotal Productos
                        </div>
                        <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono font-semibold">
                          {formatCOP(productsSubtotal)}
                        </div>
                      </div>
                    </>
                  )}

                  {/* 4. Servicios */}
                  {servicesList.length > 0 && (
                    <>
                      {servicesList.map((service, index) => {
                        const serviceTotal = (service.price || 0) * (service.quantity || 1);
                        const unitPrice = service.price || 0;
                        const quantity = service.quantity || 1;
                        const unitLabel = service.unit || getServiceUnitLabel();

                        const conceptText =
                          quantity > 1
                            ? `${service.name} ${formatCOP(unitPrice)} ${unitLabel} x${quantity}`
                            : `${service.name} ${formatCOP(unitPrice)} ${unitLabel}`;

                        return (
                          <div
                            key={index}
                            className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50"
                          >
                            <div className="px-4 py-3 text-slate-600 text-sm pl-6">
                              {conceptText}
                            </div>
                            <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
                              {formatCOP(serviceTotal)}
                            </div>
                          </div>
                        );
                      })}
                      <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
                        <div className="px-4 py-3 text-slate-700 text-sm font-medium">
                          Subtotal Servicios
                        </div>
                        <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono font-semibold">
                          {formatCOP(servicesSubtotal)}
                        </div>
                      </div>
                    </>
                  )}

                  {/* 5. Total Membresía, Productos y Servicios */}
                  {(membershipPrice > 0 || productsSubtotal > 0 || servicesSubtotal > 0) && (
                    <div className="grid grid-cols-2 border-b-2 border-slate-300 bg-blue-50">
                      <div className="px-4 py-3 text-slate-800 text-sm font-bold">
                        Total Membresía, Productos y Servicios
                      </div>
                      <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono font-bold">
                        {formatCOP(membershipPrice + productsSubtotal + servicesSubtotal)}
                      </div>
                    </div>
                  )}

                  {/* 6. Descuentos */}
                  {(membershipDiscount > 0 || contractDiscount > 0) && (
                    <>
                      {membershipDiscount > 0 && (
                        <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-green-50">
                          <div className="px-4 py-3 text-slate-600 text-sm pl-6">
                            Descuento Membresía ({quotation.membershipDiscountPercent || 0}%)
                          </div>
                          <div className="px-4 py-3 text-green-600 text-sm text-right font-mono">
                            -{formatCOP(membershipDiscount)}
                          </div>
                        </div>
                      )}

                      {contractDiscount > 0 && (
                        <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-green-50">
                          <div className="px-4 py-3 text-slate-600 text-sm pl-6">
                            Descuento Plan ({quotation.planDiscount || 0}%)
                          </div>
                          <div className="px-4 py-3 text-green-600 text-sm text-right font-mono">
                            -{formatCOP(contractDiscount)}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 border-b-2 border-slate-300 bg-green-50">
                        <div className="px-4 py-3 text-green-700 text-sm font-bold">
                          Total Descuentos
                        </div>
                        <div className="px-4 py-3 text-green-600 text-sm text-right font-mono font-bold">
                          -{formatCOP(totalDiscount)}
                        </div>
                      </div>
                    </>
                  )}

                  {/* 7. Total Base de Impuesto */}
                  <div className="grid grid-cols-2 border-b-2 border-slate-300 bg-blue-50">
                    <div className="px-4 py-3 text-slate-800 text-sm font-bold">
                      Total Base de Impuesto (Membresía, productos, servicios)
                    </div>
                    <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono font-bold">
                      {formatCOP(subtotalBeforeTax)}
                    </div>
                  </div>

                  {/* 8. IVA 19% */}
                  <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50">
                    <div className="px-4 py-3 text-slate-600 text-sm">IVA 19%</div>
                    <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
                      {formatCOP(iva)}
                    </div>
                  </div>

                  {/* 9. Total a Pagar */}
                  <div className="grid grid-cols-2 bg-gradient-to-r from-blue-100 to-indigo-100 border-t-2 border-blue-300">
                    <div className="px-4 py-4 text-slate-800 text-lg font-bold">Total a Pagar</div>
                    <div className="px-4 py-4 text-right">
                      <span className="text-lg font-bold font-mono text-green-600">
                        {formatCOP(quotation.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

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

export default memo(QuotationDetailModal, (prevProps, nextProps) => {
  return (
    prevProps.isOpen === nextProps.isOpen && prevProps.quotation?.id === nextProps.quotation?.id
  );
});
