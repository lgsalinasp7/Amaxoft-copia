"use client";

import React, { useState, useEffect } from "react";
import {
  Eye,
  Search,
  Filter,
  Calendar,
  User,
  DollarSign,
  Clock,
  AlertCircle,
  Phone,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import QuotationTrackingPanel from "./QuotationTrackingPanel";
import AdvisorMetrics from "./AdvisorMetrics";
import CreateTaskModal from "./CreateTaskModal";

interface Quotation {
  id: string;
  consecutiveNumber: string;
  clientName: string;
  clientEmail: string;
  clientCode: string | null;
  membership: string | null;
  plan: string | null;
  services: string[];
  total: number;
  status: string;
  advisorName: string | null;
  advisorId: string | null;
  createdAt: string;
  timerExpiresAt: string | null;
}

interface QuotationCRMViewProps {
  quotations: Quotation[];
  isLoading: boolean;
  userRole: string;
  userId: string;
  advisorId?: string | null;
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

export default function QuotationCRMView({
  quotations,
  isLoading,
  userRole,
  userId,
  advisorId,
  onRefresh,
}: QuotationCRMViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [isTrackingPanelOpen, setIsTrackingPanelOpen] = useState(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [taskQuotationId, setTaskQuotationId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const filteredQuotations = quotations.filter((q) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      q.consecutiveNumber.toLowerCase().includes(searchLower) ||
      q.clientName.toLowerCase().includes(searchLower) ||
      q.clientEmail.toLowerCase().includes(searchLower) ||
      (q.clientCode && q.clientCode.toLowerCase().includes(searchLower));
    const matchesStatus = statusFilter === "ALL" || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calcular paginación
  const totalPages = Math.ceil(filteredQuotations.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedQuotations = filteredQuotations.slice(startIndex, endIndex);

  // Resetear a página 1 cuando cambian los filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const handleQuotationClick = (quotation: Quotation) => {
    setSelectedQuotation(quotation);
    setIsTrackingPanelOpen(true);
  };

  const handleClosePanel = () => {
    setIsTrackingPanelOpen(false);
    setSelectedQuotation(null);
    onRefresh?.();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-24 bg-gray-200 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-32 bg-gray-200 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Métricas del Asesor (solo para asesores) */}
      {advisorId && userRole.includes("AS") && (
        <div>
          <AdvisorMetrics advisorId={advisorId} />
        </div>
      )}

      {/* Filtros y Búsqueda */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar por número, cliente o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">Todos los estados</option>
                {Object.entries(STATUS_CONFIG).map(([status, config]) => (
                  <option key={status} value={status}>
                    {config.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Cotizaciones */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredQuotations.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500">No se encontraron cotizaciones</p>
          </div>
        ) : (
          paginatedQuotations.map((quotation) => {
            const statusConfig = STATUS_CONFIG[quotation.status] || STATUS_CONFIG.OPEN;
            const isOverdue =
              quotation.timerExpiresAt && new Date(quotation.timerExpiresAt) < new Date();

            return (
              <Card
                key={quotation.id}
                className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-300"
                onClick={() => handleQuotationClick(quotation)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900 mb-1">
                        {quotation.consecutiveNumber}
                      </h3>
                      <p className="text-sm text-gray-600">{quotation.clientName}</p>
                    </div>
                    <Badge className={`${statusConfig.bgColor} ${statusConfig.color} border-0`}>
                      {statusConfig.label}
                    </Badge>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="w-4 h-4" />
                      <span>{quotation.clientEmail}</span>
                    </div>
                    {quotation.clientCode && (
                      <div className="flex items-center gap-2 text-sm text-[#166099] font-medium">
                        <User className="w-4 h-4" />
                        <span>Código: {quotation.clientCode}</span>
                      </div>
                    )}
                    {quotation.advisorName && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <User className="w-4 h-4" />
                        <span>Asesor: {quotation.advisorName}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <DollarSign className="w-4 h-4" />
                      <span className="font-semibold">
                        ${quotation.total.toLocaleString("es-CO")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(quotation.createdAt).toLocaleDateString("es-ES", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    {isOverdue && (
                      <div className="flex items-center gap-2 text-sm text-red-600">
                        <Clock className="w-4 h-4" />
                        <span className="font-semibold">Timer vencido</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuotationClick(quotation);
                        }}
                        className="flex-shrink-0"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Ver Seguimiento
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTaskQuotationId(quotation.id);
                          setIsCreateTaskModalOpen(true);
                        }}
                        className="bg-[#166099] hover:bg-[#145080] text-white flex-shrink-0"
                      >
                        <Phone className="w-4 h-4 mr-2" />
                        Contactar
                      </Button>
                    </div>
                    {quotation.membership && (
                      <div className="flex justify-start">
                        <Badge variant="outline" className="text-xs">
                          {quotation.membership}
                        </Badge>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Paginación e información */}
      {!isLoading && filteredQuotations.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          {/* Controles de paginación - solo si hay más de una página */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mb-3">
              {/* Botón Anterior */}
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </button>

              {/* Números de página */}
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === page
                        ? "bg-[#166099] text-white shadow-md"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              {/* Botón Siguiente */}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Información de página - siempre visible */}
          <div className="text-center">
            <span className="text-xs text-gray-500">
              {totalPages > 1 ? (
                <>
                  Página {currentPage} de {totalPages} - Mostrando {startIndex + 1} a{" "}
                  {Math.min(endIndex, filteredQuotations.length)} de {filteredQuotations.length}{" "}
                  cotizaciones
                </>
              ) : (
                <>
                  Mostrando {filteredQuotations.length} cotización
                  {filteredQuotations.length !== 1 ? "es" : ""}
                </>
              )}
            </span>
          </div>
        </div>
      )}

      {/* Panel de Seguimiento Lateral */}
      {selectedQuotation && (
        <QuotationTrackingPanel
          quotationId={selectedQuotation.id}
          isOpen={isTrackingPanelOpen}
          onClose={handleClosePanel}
          onRefresh={onRefresh}
          quotationData={{
            clientName: selectedQuotation.clientName,
            clientEmail: selectedQuotation.clientEmail,
            clientPhone: undefined, // No tenemos phone en esta vista, pero podemos obtenerlo después
          }}
        />
      )}

      {/* Modal de Crear Tarea */}
      {taskQuotationId && (
        <CreateTaskModal
          quotationId={taskQuotationId}
          clientName={
            filteredQuotations.find((q) => q.id === taskQuotationId)?.clientName || "Cliente"
          }
          clientEmail={filteredQuotations.find((q) => q.id === taskQuotationId)?.clientEmail || ""}
          clientPhone={undefined}
          isOpen={isCreateTaskModalOpen}
          onClose={() => {
            setIsCreateTaskModalOpen(false);
            setTaskQuotationId(null);
          }}
          onSuccess={() => {
            onRefresh?.();
          }}
        />
      )}
    </div>
  );
}
