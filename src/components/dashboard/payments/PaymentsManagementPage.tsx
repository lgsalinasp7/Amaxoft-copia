"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  CreditCard,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  Search,
  Filter,
  RefreshCcw,
  Building2,
  User,
  Mail,
  Phone,
  Calendar,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { UserRole } from "@/types/auth-extended";
import ValidatePaymentModal from "./ValidatePaymentModal";
import PaymentDetailModal from "./PaymentDetailModal";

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

interface PaymentsManagementPageProps {
  userRole: UserRole;
  userId: string;
}

export default function PaymentsManagementPage({
  userRole,
  userId,
}: PaymentsManagementPageProps) {
  const [quotations, setQuotations] = useState<PaymentQuotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("PAYMENT_VALIDATING");
  const [selectedQuotation, setSelectedQuotation] = useState<PaymentQuotation | null>(null);
  const [showValidateModal, setShowValidateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Verificar si el usuario tiene permisos
  const hasPermission = [
    "ADM1",
    "ADM2",
    "CEO1",
    "CEO2",
    "CEO3",
    "CEOM",
    "ASIN",
    "ASEX",
  ].includes(userRole);

  const loadQuotations = useCallback(async () => {
    if (!hasPermission) return;

    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter && statusFilter !== "all") {
        params.append("status", statusFilter);
      }

      const response = await fetch(`/api/quotations?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Error al cargar cotizaciones");
      }

      const data = await response.json();
      // Extraer el array de quotations de la respuesta
      const quotationsArray = data.data?.quotations || [];
      setQuotations(quotationsArray);
    } catch (error) {
      console.error("Error loading quotations:", error);
      toast.error("Error al cargar las cotizaciones");
    } finally {
      setLoading(false);
    }
  }, [hasPermission, statusFilter]);

  useEffect(() => {
    loadQuotations();
  }, [loadQuotations]);

  const handleValidatePayment = (quotation: PaymentQuotation) => {
    setSelectedQuotation(quotation);
    setShowValidateModal(true);
  };

  const handleViewDetail = (quotation: PaymentQuotation) => {
    setSelectedQuotation(quotation);
    setShowDetailModal(true);
  };

  const handleValidationComplete = () => {
    setShowValidateModal(false);
    setShowDetailModal(false);
    setSelectedQuotation(null);
    loadQuotations();
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedQuotation(null);
  };

  const handleValidateFromDetail = () => {
    setShowDetailModal(false);
    setShowValidateModal(true);
  };

  const filteredQuotations = quotations.filter((q) => {
    const matchesSearch =
      q.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.clientEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.consecutiveNumber?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PAYMENT_VALIDATING":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "PAID":
        return "bg-green-100 text-green-800 border-green-200";
      case "AUTHORIZED":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PAYMENT_VALIDATING":
        return "Pendiente Validacion";
      case "PAID":
        return "Pago Validado";
      case "AUTHORIZED":
        return "Autorizado";
      default:
        return status;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Contar pagos pendientes de validacion
  const pendingCount = quotations.filter(
    (q) => q.status === "PAYMENT_VALIDATING"
  ).length;

  if (!hasPermission) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-xl font-semibold text-slate-800 mb-2">
          Acceso Denegado
        </h2>
        <p className="text-slate-600">
          No tienes permisos para acceder a esta seccion.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <CreditCard className="w-7 h-7 text-[#166099]" />
            Gestion de Pagos
          </h1>
          <p className="text-slate-600 mt-1">
            Validacion de pagos recibidos y habilitacion de acceso
          </p>
        </div>

        {/* Contador de pendientes */}
        {pendingCount > 0 && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-2 px-4 py-2 bg-amber-100 border-2 border-amber-300 rounded-xl"
          >
            <Clock className="w-5 h-5 text-amber-600 animate-pulse" />
            <span className="font-semibold text-amber-800">
              {pendingCount} pago{pendingCount !== 1 ? "s" : ""} pendiente
              {pendingCount !== 1 ? "s" : ""} de validacion
            </span>
          </motion.div>
        )}
      </div>

      {/* Filtros */}
      <Card className="border border-slate-200">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Busqueda */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Buscar por nombre, email o numero de cotizacion..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filtro de estado */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="PAYMENT_VALIDATING">
                  Pendientes de Validacion
                </SelectItem>
                <SelectItem value="PAID">Pagados y Validados</SelectItem>
                <SelectItem value="AUTHORIZED">Autorizados</SelectItem>
              </SelectContent>
            </Select>

            {/* Boton refrescar */}
            <Button variant="outline" onClick={loadQuotations} className="gap-2">
              <RefreshCcw className="w-4 h-4" />
              Actualizar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Lista de pagos */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#166099]"></div>
        </div>
      ) : filteredQuotations.length === 0 ? (
        <Card className="border border-slate-200">
          <CardContent className="py-12 text-center">
            <CreditCard className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700 mb-2">
              No hay pagos para mostrar
            </h3>
            <p className="text-slate-500">
              {statusFilter === "PAYMENT_VALIDATING"
                ? "No hay pagos pendientes de validacion en este momento."
                : "No se encontraron cotizaciones con los filtros seleccionados."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredQuotations.map((quotation) => (
            <motion.div
              key={quotation.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card
                className={`border-2 ${
                  quotation.status === "PAYMENT_VALIDATING"
                    ? "border-amber-200 bg-gradient-to-r from-amber-50/50 to-white"
                    : "border-slate-200"
                } hover:shadow-lg transition-all duration-200`}
              >
                <CardHeader className="pb-3">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center shadow-md"
                        style={{
                          background:
                            quotation.status === "PAYMENT_VALIDATING"
                              ? "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
                              : "linear-gradient(135deg, #166099 0%, #3698d0 100%)",
                        }}
                      >
                        {quotation.status === "PAYMENT_VALIDATING" ? (
                          <Clock className="w-5 h-5 text-white" />
                        ) : (
                          <CheckCircle className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg font-semibold text-slate-800">
                          {quotation.consecutiveNumber}
                        </CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            className={`${getStatusColor(quotation.status)} text-xs`}
                          >
                            {getStatusText(quotation.status)}
                          </Badge>
                          {quotation.paidAt && (
                            <span className="text-xs text-slate-500">
                              Pagado: {formatDate(quotation.paidAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#166099]">
                        {formatCurrency(Number(quotation.grandTotal))}
                      </p>
                      {quotation.membership && (
                        <p className="text-sm text-slate-500">
                          Membresia: {quotation.membership.name}
                        </p>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    {/* Info del cliente */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-slate-700 flex items-center gap-1">
                        <User className="w-4 h-4" />
                        Informacion del Cliente
                      </h4>
                      <div className="bg-slate-50 rounded-lg p-3 space-y-1 text-sm">
                        <p className="font-medium text-slate-800">
                          {quotation.clientName}
                        </p>
                        <p className="text-slate-600 flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {quotation.clientEmail}
                        </p>
                        <p className="text-slate-600 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {quotation.clientPhone || "No registrado"}
                        </p>
                      </div>
                    </div>

                    {/* Info de productos */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-slate-700 flex items-center gap-1">
                        <Building2 className="w-4 h-4" />
                        Productos Adquiridos
                      </h4>
                      <div className="bg-slate-50 rounded-lg p-3 space-y-1 text-sm">
                        {quotation.quotationItems &&
                        quotation.quotationItems.length > 0 ? (
                          quotation.quotationItems.map((item, index) => (
                            <p key={item.id || index} className="text-slate-600">
                              - {item.product?.name || "Producto"}{" "}
                              {item.product?.sku && (
                                <span className="text-slate-400">
                                  ({item.product.sku})
                                </span>
                              )}
                            </p>
                          ))
                        ) : (
                          <p className="text-slate-500">
                            Solo membresia, sin productos adicionales
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Timeline de fechas */}
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 mb-4">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Creado: {formatDate(quotation.createdAt)}
                    </span>
                    {quotation.paidAt && (
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        Pago recibido: {formatDate(quotation.paidAt)}
                      </span>
                    )}
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-200">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => handleViewDetail(quotation)}
                    >
                      <Eye className="w-4 h-4" />
                      Ver Detalle
                    </Button>

                    {quotation.status === "PAYMENT_VALIDATING" && (
                      <Button
                        size="sm"
                        className="gap-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md"
                        onClick={() => handleValidatePayment(quotation)}
                      >
                        <CheckCircle className="w-4 h-4" />
                        Validar Pago
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal de detalle */}
      {showDetailModal && selectedQuotation && (
        <PaymentDetailModal
          quotation={selectedQuotation}
          isOpen={showDetailModal}
          onClose={handleCloseDetailModal}
          onValidate={
            selectedQuotation.status === "PAYMENT_VALIDATING"
              ? handleValidateFromDetail
              : undefined
          }
        />
      )}

      {/* Modal de validacion */}
      {showValidateModal && selectedQuotation && (
        <ValidatePaymentModal
          quotation={selectedQuotation}
          isOpen={showValidateModal}
          onClose={() => {
            setShowValidateModal(false);
            setSelectedQuotation(null);
          }}
          onValidated={handleValidationComplete}
        />
      )}
    </div>
  );
}

