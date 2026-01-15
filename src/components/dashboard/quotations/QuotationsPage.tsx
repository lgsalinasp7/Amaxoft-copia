"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  UserPlus,
  Send,
  CreditCard,
  XCircle,
  RotateCcw,
  MessageSquare,
  Key,
  LayoutDashboard,
  Table,
} from "lucide-react";
import { UserRole } from "@/types/auth-extended";
import KPICard from "../shared/KPICard";
import AssignAdvisorModal from "./AssignAdvisorModal";
import PINModal from "./PINModal";
import dynamic from "next/dynamic";
import QuotationCRMView from "./QuotationCRMView";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const QuotationDetailModal = dynamic(() => import("./QuotationDetailModal"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  ),
});

interface QuotationsPageProps {
  userRole: UserRole;
  userId: string;
}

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

// Roles administrativos que tienen acceso completo
const ADMIN_ROLES: UserRole[] = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];
const ADVISOR_ROLES: UserRole[] = ["ASIN", "ASEX"];

// Colores de estado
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

export default function QuotationsPage({ userRole, userId }: QuotationsPageProps) {
  const isAdmin = ADMIN_ROLES.includes(userRole);
  const isAdvisor = ADVISOR_ROLES.includes(userRole);

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isPINModalOpen, setIsPINModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "crm">(isAdvisor ? "crm" : "table");
  const [advisorId, setAdvisorId] = useState<string | null>(null);
  const itemsPerPage = 10;

  // Estados para diálogos de confirmación
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    action: () => Promise<void>;
    variant?: "default" | "destructive";
  }>({
    isOpen: false,
    title: "",
    description: "",
    action: async () => {},
    variant: "default",
  });

  // Estados para modal de input (razón de desestimación)
  const [inputDialog, setInputDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    placeholder: string;
    value: string;
    action: (value: string) => Promise<void>;
  }>({
    isOpen: false,
    title: "",
    description: "",
    placeholder: "",
    value: "",
    action: async () => {},
  });

  const loadQuotations = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") {
        params.append("status", statusFilter);
      }
      params.append("page", currentPage.toString());
      params.append("limit", itemsPerPage.toString());

      const response = await fetch(`/api/quotations?${params.toString()}`);
      if (response.ok) {
        const responseData = await response.json();

        // La API retorna { success: true, data: { quotations: [...], total, page, limit, totalPages } }
        const quotationsData = responseData.data || {};
        const quotationsArray = quotationsData.quotations || [];

        // Transformar datos de la API
        const transformedQuotations: Quotation[] = quotationsArray.map((q: any) => {
          // Calcular grandTotal si no está guardado (para cotizaciones antiguas)
          let grandTotal = parseFloat(q.grandTotal?.toString() || "0");

          // Si grandTotal es 0 o no existe, calcularlo desde los valores guardados
          if (grandTotal === 0) {
            const membershipPrice = parseFloat(q.membershipPrice?.toString() || "0");
            const membershipDiscount = parseFloat(q.membershipDiscount?.toString() || "0");
            const subtotalProducts = parseFloat(q.subtotalProducts?.toString() || "0");
            const subtotalServices = parseFloat(q.subtotalServices?.toString() || "0");
            const contractDiscount = parseFloat(q.contractDiscount?.toString() || "0");
            const taxAmount = parseFloat(q.taxAmount?.toString() || "0");

            // Si taxAmount está guardado, usar valores guardados
            if (taxAmount > 0) {
              const membershipWithDiscount = membershipPrice - membershipDiscount;
              const productsServicesWithDiscount =
                subtotalProducts + subtotalServices - contractDiscount;
              const totalBaseImpuesto = membershipWithDiscount + productsServicesWithDiscount;
              grandTotal = totalBaseImpuesto + taxAmount;
            } else {
              // Calcular desde relaciones si no hay valores guardados
              const membershipWithDiscount = membershipPrice - membershipDiscount;
              const productsServicesWithDiscount =
                subtotalProducts + subtotalServices - contractDiscount;
              const totalBaseImpuesto = membershipWithDiscount + productsServicesWithDiscount;
              const calculatedTax = totalBaseImpuesto * 0.19;
              grandTotal = totalBaseImpuesto + calculatedTax;
            }
          }

          return {
            id: q.id,
            consecutiveNumber: q.consecutiveNumber || "COT-000000",
            clientName: q.clientName || q.user?.name || "Sin nombre",
            clientEmail: q.clientEmail || q.user?.email || "Sin email",
            clientCode: q.user?.customId || null,
            membership: q.membership?.name || null,
            plan: q.contractPlan?.name || null,
            services: q.quotationServiceItems?.map((s: any) => s.service?.name) || [],
            total: grandTotal, // Usar grandTotal que incluye membresía + productos/servicios + IVA
            status: q.status || "OPEN",
            advisorName: q.advisorQuotations?.[0]?.advisor?.user?.name || null,
            advisorId: q.advisorQuotations?.[0]?.advisorId || null,
            createdAt: q.createdAt,
            timerExpiresAt: q.timerExpiresAt,
          };
        });

        setQuotations(transformedQuotations);
        setTotalPages(
          quotationsData.totalPages ||
            Math.ceil((quotationsData.total || transformedQuotations.length) / itemsPerPage)
        );
      }
    } catch (error) {
      console.error("Error loading quotations:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, statusFilter, itemsPerPage]);

  // Cargar cotizaciones
  useEffect(() => {
    loadQuotations();
  }, [loadQuotations]);

  // Filtrar por búsqueda
  const filteredQuotations = quotations.filter((q) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      q.consecutiveNumber.toLowerCase().includes(searchLower) ||
      q.clientName.toLowerCase().includes(searchLower) ||
      q.clientEmail.toLowerCase().includes(searchLower) ||
      (q.clientCode && q.clientCode.toLowerCase().includes(searchLower))
    );
  });

  // Calcular estadísticas
  const stats = {
    total: quotations.length,
    open: quotations.filter((q) => q.status === "OPEN").length,
    inNegotiation: quotations.filter((q) =>
      ["ASSIGNED", "PENDING_AUTHORIZATION"].includes(q.status)
    ).length,
    pendingPayment: quotations.filter((q) => q.status === "AUTHORIZED").length,
    urgent: quotations.filter((q) => ["EXPIRED", "DISMISSED"].includes(q.status)).length,
  };

  // Formatear moneda
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("es-CO", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  };

  // Obtener acciones disponibles según estado y rol
  const getAvailableActions = (quotation: Quotation) => {
    const actions: { id: string; label: string; icon: React.ComponentType<any>; color: string }[] =
      [];

    // Ver detalle siempre disponible
    actions.push({ id: "view", label: "Ver detalle", icon: Eye, color: "text-gray-600" });

    // Admin tiene todas las acciones (superusuario)
    if (isAdmin) {
      switch (quotation.status) {
        case "OPEN":
          actions.push({
            id: "assign",
            label: "Asignar asesor",
            icon: UserPlus,
            color: "text-blue-600",
          });
          actions.push({
            id: "take",
            label: "Tomar cotización",
            icon: MessageSquare,
            color: "text-purple-600",
          });
          actions.push({
            id: "dismiss",
            label: "Desestimar",
            icon: XCircle,
            color: "text-red-600",
          });
          break;
        case "ASSIGNED":
          actions.push({
            id: "reassign",
            label: "Reasignar",
            icon: UserPlus,
            color: "text-blue-600",
          });
          actions.push({
            id: "contact",
            label: "Contactar cliente",
            icon: MessageSquare,
            color: "text-green-600",
          });
          actions.push({
            id: "start_negotiation",
            label: "Iniciar negociación",
            icon: Send,
            color: "text-purple-600",
          });
          actions.push({
            id: "dismiss",
            label: "Desestimar",
            icon: XCircle,
            color: "text-red-600",
          });
          break;
        case "PENDING_AUTHORIZATION":
          actions.push({
            id: "generate_pin",
            label: "Generar PIN",
            icon: Key,
            color: "text-amber-600",
          });
          actions.push({ id: "send_pin", label: "Enviar PIN", icon: Send, color: "text-blue-600" });
          actions.push({
            id: "dismiss",
            label: "Desestimar",
            icon: XCircle,
            color: "text-red-600",
          });
          break;
        case "AUTHORIZED":
          actions.push({
            id: "confirm_payment",
            label: "Confirmar pago",
            icon: CreditCard,
            color: "text-green-600",
          });
          actions.push({
            id: "dismiss",
            label: "Desestimar",
            icon: XCircle,
            color: "text-red-600",
          });
          break;
        case "PAID":
          actions.push({
            id: "deliver_credentials",
            label: "Entregar credenciales",
            icon: Key,
            color: "text-emerald-600",
          });
          actions.push({
            id: "close",
            label: "Cerrar cotización",
            icon: CheckCircle,
            color: "text-gray-600",
          });
          break;
        case "DISMISSED":
          actions.push({ id: "reopen", label: "Reabrir", icon: RotateCcw, color: "text-blue-600" });
          break;
      }
    } else if (isAdvisor) {
      // Asesor tiene acciones limitadas
      switch (quotation.status) {
        case "OPEN":
          actions.push({
            id: "take",
            label: "Tomar cotización",
            icon: MessageSquare,
            color: "text-purple-600",
          });
          break;
        case "ASSIGNED":
          if (quotation.advisorId === userId) {
            actions.push({
              id: "contact",
              label: "Contactar cliente",
              icon: MessageSquare,
              color: "text-green-600",
            });
            actions.push({
              id: "start_negotiation",
              label: "Iniciar negociación",
              icon: Send,
              color: "text-purple-600",
            });
          }
          break;
        case "PENDING_AUTHORIZATION":
          if (quotation.advisorId === userId) {
            actions.push({
              id: "generate_pin",
              label: "Generar PIN",
              icon: Key,
              color: "text-amber-600",
            });
            actions.push({
              id: "send_pin",
              label: "Enviar PIN",
              icon: Send,
              color: "text-blue-600",
            });
          }
          break;
        case "AUTHORIZED":
          if (quotation.advisorId === userId) {
            actions.push({
              id: "confirm_payment",
              label: "Confirmar pago",
              icon: CreditCard,
              color: "text-green-600",
            });
          }
          break;
        case "PAID":
          if (quotation.advisorId === userId) {
            actions.push({
              id: "deliver_credentials",
              label: "Entregar credenciales",
              icon: Key,
              color: "text-emerald-600",
            });
            actions.push({
              id: "close",
              label: "Cerrar cotización",
              icon: CheckCircle,
              color: "text-gray-600",
            });
          }
          break;
      }
    }

    return actions;
  };

  // Manejar acción
  const handleAction = async (actionId: string, quotation: Quotation) => {
    setSelectedQuotation(quotation);

    switch (actionId) {
      case "view":
        setIsDetailModalOpen(true);
        break;
      case "assign":
      case "reassign":
        setIsAssignModalOpen(true);
        break;
      case "take":
        await handleTakeQuotation(quotation);
        break;
      case "generate_pin":
        setIsPINModalOpen(true);
        break;
      case "send_pin":
        await handleSendPIN(quotation);
        break;
      case "contact":
        await handleContactClient(quotation);
        break;
      case "start_negotiation":
        await handleStartNegotiation(quotation);
        break;
      case "confirm_payment":
        await handleConfirmPayment(quotation);
        break;
      case "deliver_credentials":
        await handleDeliverCredentials(quotation);
        break;
      case "close":
        await handleCloseQuotation(quotation);
        break;
      case "dismiss":
        await handleDismissQuotation(quotation);
        break;
      case "reopen":
        await handleReopenQuotation(quotation);
        break;
    }
  };

  // Tomar cotización
  const handleTakeQuotation = async (quotation: Quotation) => {
    try {
      const response = await fetch("/api/quotations/take", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quotationId: quotation.id }),
      });

      const result = await response.json();
      if (!response.ok) {
        toast.error("Error al tomar cotización", {
          description: result.error || result.message || "No se pudo procesar la solicitud",
        });
        return;
      }

      toast.success("Cotización tomada exitosamente", {
        description: "Tienes 24 horas para aprobarla.",
      });
      loadQuotations();
    } catch (error: any) {
      toast.error("Error al tomar cotización", {
        description: error.message || "Ocurrió un error inesperado",
      });
    }
  };

  // Enviar PIN (ya generado)
  const handleSendPIN = async (quotation: Quotation) => {
    try {
      const response = await fetch(`/api/quotations/${quotation.id}/pin/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const result = await response.json();
      if (!response.ok) {
        toast.error("Error al enviar PIN", {
          description: result.error || result.message || "No se pudo enviar el PIN",
        });
        return;
      }

      toast.success("PIN enviado exitosamente", {
        description: "El cliente recibirá el PIN en su correo.",
      });
      loadQuotations();
    } catch (error: any) {
      toast.error("Error al enviar PIN", {
        description: error.message || "Ocurrió un error inesperado",
      });
    }
  };

  // Contactar cliente
  const handleContactClient = async (quotation: Quotation) => {
    const email = `mailto:${quotation.clientEmail}`;
    window.open(email, "_blank");
  };

  // Iniciar negociación
  const handleStartNegotiation = async (quotation: Quotation) => {
    // Esto podría actualizar el estado o crear un registro
    toast.info("Funcionalidad en desarrollo", {
      description: "La funcionalidad de negociación estará disponible próximamente.",
    });
  };

  // Confirmar pago
  const handleConfirmPayment = async (quotation: Quotation) => {
    setConfirmDialog({
      isOpen: true,
      title: "Confirmar pago",
      description: `¿Confirmas que el cliente "${quotation.clientName}" ha realizado el pago de la cotización ${quotation.consecutiveNumber}?`,
      variant: "default",
      action: async () => {
        try {
          const response = await fetch(`/api/quotations/${quotation.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "PAID" }),
          });

          const result = await response.json();
          if (!response.ok) {
            toast.error("Error al confirmar pago", {
              description: result.error || result.message || "No se pudo procesar la solicitud",
            });
            return;
          }

          toast.success("Pago confirmado exitosamente", {
            description: "La cotización ha sido marcada como pagada.",
          });
          loadQuotations();
        } catch (error: any) {
          toast.error("Error al confirmar pago", {
            description: error.message || "Ocurrió un error inesperado",
          });
        }
      },
    });
  };

  // Entregar credenciales
  const handleDeliverCredentials = async (quotation: Quotation) => {
    toast.info("Funcionalidad en desarrollo", {
      description: "La entrega de credenciales estará disponible próximamente.",
    });
  };

  // Cerrar cotización
  const handleCloseQuotation = async (quotation: Quotation) => {
    setConfirmDialog({
      isOpen: true,
      title: "Cerrar cotización",
      description: `¿Estás seguro de cerrar la cotización ${quotation.consecutiveNumber}? Esta acción marcará la cotización como completada.`,
      variant: "default",
      action: async () => {
        try {
          const response = await fetch(`/api/quotations/${quotation.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "CLOSED" }),
          });

          const result = await response.json();
          if (!response.ok) {
            toast.error("Error al cerrar cotización", {
              description: result.error || result.message || "No se pudo procesar la solicitud",
            });
            return;
          }

          toast.success("Cotización cerrada exitosamente", {
            description: "La cotización ha sido marcada como completada.",
          });
          loadQuotations();
        } catch (error: any) {
          toast.error("Error al cerrar cotización", {
            description: error.message || "Ocurrió un error inesperado",
          });
        }
      },
    });
  };

  // Desestimar cotización
  const handleDismissQuotation = async (quotation: Quotation) => {
    setInputDialog({
      isOpen: true,
      title: "Desestimar cotización",
      description: `¿Estás seguro de desestimar la cotización ${quotation.consecutiveNumber}? Por favor ingresa el motivo:`,
      placeholder: "Ingresa la razón de desestimación...",
      value: "",
      action: async (reason: string) => {
        if (!reason.trim()) {
          toast.error("Razón requerida", {
            description: "Debes ingresar una razón para desestimar la cotización.",
          });
          return;
        }

        try {
          const response = await fetch(`/api/quotations/${quotation.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "DISMISSED", dismissalReason: reason }),
          });

          const result = await response.json();
          if (!response.ok) {
            toast.error("Error al desestimar cotización", {
              description: result.error || result.message || "No se pudo procesar la solicitud",
            });
            return;
          }

          toast.success("Cotización desestimada", {
            description: "La cotización ha sido marcada como desestimada.",
          });
          loadQuotations();
        } catch (error: any) {
          toast.error("Error al desestimar cotización", {
            description: error.message || "Ocurrió un error inesperado",
          });
        }
      },
    });
  };

  // Reabrir cotización
  const handleReopenQuotation = async (quotation: Quotation) => {
    setConfirmDialog({
      isOpen: true,
      title: "Reabrir cotización",
      description: `¿Estás seguro de reabrir la cotización ${quotation.consecutiveNumber}? La cotización volverá al estado "Abierta".`,
      variant: "default",
      action: async () => {
        try {
          const response = await fetch(`/api/quotations/${quotation.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "OPEN" }),
          });

          const result = await response.json();
          if (!response.ok) {
            toast.error("Error al reabrir cotización", {
              description: result.error || result.message || "No se pudo procesar la solicitud",
            });
            return;
          }

          toast.success("Cotización reabierta exitosamente", {
            description: "La cotización está disponible nuevamente.",
          });
          loadQuotations();
        } catch (error: any) {
          toast.error("Error al reabrir cotización", {
            description: error.message || "Ocurrió un error inesperado",
          });
        }
      },
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Gestión de Cotizaciones</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Administra y da seguimiento a las cotizaciones
          </p>
        </div>
      </div>

      {/* Cards de KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KPICard
          title="Total Abiertas"
          value={stats.open}
          icon={FileText}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-50"
          footer={{ label: "Nuevas hoy", value: "0", color: "text-blue-600" }}
        />
        <KPICard
          title="En Negociación"
          value={stats.inNegotiation}
          icon={Clock}
          iconColor="text-amber-600"
          iconBgColor="bg-amber-50"
          footer={{ label: "Pendientes PIN", value: "0", color: "text-amber-600" }}
        />
        <KPICard
          title="Pendientes Pago"
          value={stats.pendingPayment}
          icon={CheckCircle}
          iconColor="text-green-600"
          iconBgColor="bg-green-50"
          footer={{
            label: "Autorizadas",
            value: stats.pendingPayment.toString(),
            color: "text-green-600",
          }}
        />
        <KPICard
          title="Urgentes"
          value={stats.urgent}
          icon={AlertTriangle}
          iconColor="text-red-600"
          iconBgColor="bg-red-50"
          alert={stats.urgent > 0}
          borderColor="border-red-200"
          footer={{
            label: "Expiradas/Desestimadas",
            value: stats.urgent.toString(),
            color: "text-red-600",
          }}
        />
      </div>

      {/* Toggle de Vista y Filtros */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-4">
        <div className="p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Toggle de Vista (solo para asesores y admins) */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Vista:</span>
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "table"
                    ? "bg-white text-[#166099] shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <Table className="w-4 h-4" />
                Tabla
              </button>
              <button
                onClick={() => setViewMode("crm")}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "crm"
                    ? "bg-white text-[#166099] shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Seguimiento
              </button>
            </div>
          </div>

          {/* Búsqueda y Filtros - Solo mostrar en vista Tabla */}
          {viewMode === "table" && (
            <>
              {/* Búsqueda */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar por código, cliente o email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent text-sm"
                />
              </div>

              {/* Filtro de estado */}
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#166099] focus:border-transparent"
                >
                  <option value="ALL">Todos los estados</option>
                  <option value="OPEN">Abiertas</option>
                  <option value="ASSIGNED">Asignadas</option>
                  <option value="PENDING_AUTHORIZATION">Por Autorizar</option>
                  <option value="AUTHORIZED">Autorizadas</option>
                  <option value="PAID">Pagadas</option>
                  <option value="CLOSED">Cerradas</option>
                  <option value="DISMISSED">Desestimadas</option>
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Vista CRM o Tabla */}
      {viewMode === "crm" ? (
        <QuotationCRMView
          quotations={filteredQuotations}
          isLoading={isLoading}
          userRole={userRole}
          userId={userId}
          advisorId={advisorId}
          onRefresh={loadQuotations}
        />
      ) : (
        <>
          {/* Tabla de cotizaciones */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Cotización
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Detalle
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Asesor
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-4 py-2 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center">
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#166099]"></div>
                        </div>
                      </td>
                    </tr>
                  ) : filteredQuotations.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-500 text-sm">
                        No se encontraron cotizaciones
                      </td>
                    </tr>
                  ) : (
                    filteredQuotations.map((quotation) => {
                      const statusConfig = STATUS_CONFIG[quotation.status] || STATUS_CONFIG.OPEN;
                      const actions = getAvailableActions(quotation);

                      return (
                        <tr key={quotation.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-2">
                            <span className="font-semibold text-sm text-[#166099]">
                              {quotation.consecutiveNumber}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <div>
                              <p className="font-medium text-sm text-gray-900">
                                {quotation.clientName}
                              </p>
                              <p className="text-xs text-gray-500">{quotation.clientEmail}</p>
                              {quotation.clientCode && (
                                <p className="text-xs text-[#166099] font-medium">
                                  Código: {quotation.clientCode}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-2">
                            <div className="text-xs">
                              {quotation.membership && (
                                <p className="text-gray-700">
                                  📦 {quotation.membership}{" "}
                                  {quotation.plan && `+ ${quotation.plan}`}
                                </p>
                              )}
                              {quotation.services.length > 0 && (
                                <p className="text-gray-500">
                                  🛠️ {quotation.services.length} servicio(s)
                                </p>
                              )}
                              {!quotation.membership && quotation.services.length === 0 && (
                                <p className="text-gray-400">Sin detalles</p>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-2">
                            <span className="font-semibold text-sm text-gray-900">
                              {formatCurrency(quotation.total)}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.color}`}
                            >
                              {statusConfig.label}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            {quotation.advisorName ? (
                              <span className="text-sm text-gray-700">{quotation.advisorName}</span>
                            ) : (
                              <span className="text-xs text-gray-400 italic">Sin asignar</span>
                            )}
                          </td>
                          <td className="px-4 py-2">
                            <span className="text-sm text-gray-600">
                              {formatDate(quotation.createdAt)}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <div className="flex items-center justify-center gap-1">
                              {actions.slice(0, 3).map((action) => {
                                const Icon = action.icon;
                                return (
                                  <button
                                    key={action.id}
                                    onClick={() => handleAction(action.id, quotation)}
                                    title={action.label}
                                    className={`p-1.5 rounded-lg hover:bg-gray-100 transition-colors ${action.color}`}
                                  >
                                    <Icon className="w-3.5 h-3.5" />
                                  </button>
                                );
                              })}
                              {actions.length > 3 && (
                                <div className="relative group">
                                  <button className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400">
                                    <span className="text-xs">+{actions.length - 3}</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {!isLoading && filteredQuotations.length > 0 && (
              <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                <p className="text-xs text-gray-600">
                  Mostrando {(currentPage - 1) * itemsPerPage + 1} a{" "}
                  {Math.min(currentPage * itemsPerPage, filteredQuotations.length)} de{" "}
                  {filteredQuotations.length} cotizaciones
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 py-1 text-xs font-medium text-gray-700">
                    Página {currentPage} de {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Modales */}
      {selectedQuotation && (
        <>
          <AssignAdvisorModal
            isOpen={isAssignModalOpen}
            onClose={() => setIsAssignModalOpen(false)}
            quotationId={selectedQuotation.id}
            quotationNumber={selectedQuotation.consecutiveNumber}
            currentAdvisorId={selectedQuotation.advisorId}
            onSuccess={() => {
              loadQuotations();
              setIsAssignModalOpen(false);
            }}
          />
          <PINModal
            isOpen={isPINModalOpen}
            onClose={() => setIsPINModalOpen(false)}
            quotationId={selectedQuotation.id}
            quotationNumber={selectedQuotation.consecutiveNumber}
            onSuccess={() => {
              loadQuotations();
              setIsPINModalOpen(false);
            }}
          />
        </>
      )}
      <QuotationDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedQuotation(null);
        }}
        quotationId={selectedQuotation?.id || null}
      />

      {/* Diálogo de Confirmación */}
      <AlertDialog
        open={confirmDialog.isOpen}
        onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, isOpen: open }))}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmDialog.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmDialog.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                await confirmDialog.action();
                setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
              }}
              className={
                confirmDialog.variant === "destructive"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-[#166099] hover:bg-[#124d7a]"
              }
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Diálogo de Input (para razón de desestimación) */}
      <AlertDialog
        open={inputDialog.isOpen}
        onOpenChange={(open) => setInputDialog((prev) => ({ ...prev, isOpen: open }))}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{inputDialog.title}</AlertDialogTitle>
            <AlertDialogDescription>{inputDialog.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Label htmlFor="reason" className="text-sm font-medium text-gray-700">
              Razón
            </Label>
            <Input
              id="reason"
              placeholder={inputDialog.placeholder}
              value={inputDialog.value}
              onChange={(e) => setInputDialog((prev) => ({ ...prev, value: e.target.value }))}
              className="mt-2"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setInputDialog((prev) => ({ ...prev, value: "" }))}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                await inputDialog.action(inputDialog.value);
                setInputDialog((prev) => ({ ...prev, isOpen: false, value: "" }));
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Desestimar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
