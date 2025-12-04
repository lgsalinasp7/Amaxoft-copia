"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, Calendar, User, Mail, Phone, DollarSign, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import QuotationTrackingPanel from "./QuotationTrackingPanel";

interface QuotationDetail {
  id: string;
  consecutiveNumber: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  membership?: { name: string } | null;
  contractPlan?: { name: string } | null;
  services?: Array<{ service: { name: string } }>;
  products?: Array<{ product: { name: string } }>;
  finalTotal: number;
  status: string;
  createdAt: string;
  advisorQuotations?: Array<{
    advisor: {
      user: {
        name: string | null;
        customId: string;
      };
    };
  }>;
}

interface QuotationDetailViewProps {
  quotationId: string;
  isOpen: boolean;
  onClose: () => void;
  onRefresh?: () => void;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  OPEN: { label: "Abierta", color: "text-blue-700", bgColor: "bg-blue-100" },
  ASSIGNED: { label: "Asignada", color: "text-purple-700", bgColor: "bg-purple-100" },
  PENDING_AUTHORIZATION: {
    label: "Por Autorizar",
    color: "text-amber-700",
    bgColor: "bg-amber-100",
  },
  AUTHORIZED: { label: "Autorizada", color: "text-green-700", bgColor: "bg-green-100" },
  PAID: { label: "Pagada", color: "text-emerald-700", bgColor: "bg-emerald-100" },
  CLOSED: { label: "Cerrada", color: "text-gray-700", bgColor: "bg-gray-100" },
  DISMISSED: { label: "Desestimada", color: "text-red-700", bgColor: "bg-red-100" },
  EXPIRED: { label: "Expirada", color: "text-orange-700", bgColor: "bg-orange-100" },
};

export default function QuotationDetailView({
  quotationId,
  isOpen,
  onClose,
  onRefresh,
}: QuotationDetailViewProps) {
  const [quotation, setQuotation] = useState<QuotationDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isTrackingPanelOpen, setIsTrackingPanelOpen] = useState(false);

  const loadQuotationDetails = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/quotations/${quotationId}`);
      if (res.ok) {
        const data = await res.json();
        setQuotation(data.data);
      }
    } catch (error) {
      console.error("Error loading quotation details:", error);
    } finally {
      setIsLoading(false);
    }
  }, [quotationId]);

  useEffect(() => {
    if (isOpen && quotationId) {
      loadQuotationDetails();
    }
  }, [isOpen, quotationId, loadQuotationDetails]);

  if (!isOpen) return null;

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
        <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-200 rounded w-2/3" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!quotation) {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
        <Card className="w-full max-w-4xl">
          <CardContent className="p-6">
            <p className="text-gray-500">No se pudo cargar la cotización</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusConfig = STATUS_CONFIG[quotation.status] || STATUS_CONFIG.OPEN;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
        <Card className="w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <CardHeader className="bg-gradient-to-r from-[#166099] to-[#3698d0] text-white">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white text-xl">
                  {quotation.consecutiveNumber}
                </CardTitle>
                <p className="text-white/80 text-sm mt-1">
                  {quotation.clientName}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Badge className={`${statusConfig.bgColor} ${statusConfig.color} border-0`}>
                  {statusConfig.label}
                </Badge>
                <button
                  onClick={onClose}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </CardHeader>

          {/* Content */}
          <CardContent className="flex-1 overflow-y-auto p-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Información Principal */}
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">Información del Cliente</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Nombre</p>
                        <p className="font-medium">{quotation.clientName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">{quotation.clientEmail}</p>
                      </div>
                    </div>
                    {quotation.clientPhone && (
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Teléfono</p>
                          <p className="font-medium">{quotation.clientPhone}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">Detalles de la Cotización</h3>
                  <div className="space-y-3">
                    {quotation.membership && (
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Membresía</p>
                          <p className="font-medium">{quotation.membership.name}</p>
                        </div>
                      </div>
                    )}
                    {quotation.contractPlan && (
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Plan</p>
                          <p className="font-medium">{quotation.contractPlan.name}</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      <DollarSign className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Total</p>
                        <p className="font-medium text-lg">
                          ${parseFloat(quotation.finalTotal.toString()).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Fecha de Creación</p>
                        <p className="font-medium">
                          {new Date(quotation.createdAt).toLocaleDateString("es-ES", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {quotation.advisorQuotations && quotation.advisorQuotations.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Asesor Asignado</h3>
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="font-medium">
                          {quotation.advisorQuotations[0].advisor.user.name ||
                            quotation.advisorQuotations[0].advisor.user.customId}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Panel de Seguimiento */}
              <div>
                <div className="sticky top-0">
                  <QuotationTrackingPanel
                    quotationId={quotationId}
                    isOpen={true}
                    onClose={() => setIsTrackingPanelOpen(false)}
                    onRefresh={() => {
                      loadQuotationDetails();
                      onRefresh?.();
                    }}
                    quotationData={{
                      clientName: quotation.clientName,
                      clientEmail: quotation.clientEmail,
                      clientPhone: quotation.clientPhone,
                    }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

