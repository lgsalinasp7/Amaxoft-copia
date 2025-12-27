"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  CreditCard,
  FileText,
  Clock,
  CheckCircle,
  Download,
  Eye,
  AlertCircle,
  ShoppingCart,
  Plus,
  ArrowRight,
  Star,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/stores/auth-store";
import PaymentModal from "./PaymentModal";
import dynamic from "next/dynamic";
import { CompleteProfileModal } from "@/components/auth/CompleteProfileModal";
import ValidatePINModal from "./ValidatePINModal";
import { generateQuotationPDF } from "@/lib/generate-quotation-pdf";
import { useI18n } from "@/hooks/useI18n";
import { formatDateTime } from "@/lib/date-formatters";
import { toast } from "sonner";

const QuotationDetailModal = dynamic(() => import("./QuotationDetailModal"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  ),
});

interface Quotation {
  id: string;
  number: string;
  consecutiveNumber?: string; // Código consecutivo de la cotización (ej: COT-000001)
  date: string;
  membership: string;
  membershipPrice: number;
  membershipDiscountPercent?: number;
  plan: string;
  planDiscount: number;
  products: Array<{ name: string; price: number }> | string[];
  services: Array<{ name: string; price: number; quantity?: number; unit?: string }> | string[];
  productsSubtotal: number;
  servicesSubtotal: number;
  membershipDiscount?: number;
  contractDiscount?: number;
  totalDiscount: number;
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
  clientCustomId?: string;
}

interface MembershipInfo {
  name: string;
  status: "ACTIVA" | "INACTIVA";
  startDate: Date | null;
  endDate: Date | null;
  features: string[];
}

interface UnifiedMembershipSectionProps {
  onNavigate: (sectionId: string) => void;
  className?: string;
}

export default function UnifiedMembershipSection({
  onNavigate,
  className = "",
}: UnifiedMembershipSectionProps) {
  const { isAuthenticated, user } = useAuthStore();
  const { t } = useI18n();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCompleteProfileModal, setShowCompleteProfileModal] = useState(false);
  const [showValidatePINModal, setShowValidatePINModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentMembership, setCurrentMembership] = useState<MembershipInfo | null>(null);
  const [userProfile, setUserProfile] = useState<{
    profileCompleted: boolean;
    profileValidated: boolean;
  } | null>(null);

  // Cargar datos del usuario y perfil
  const loadUserProfile = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.success && data?.data?.user) {
          const user = data.data.user;
          const profileState = {
            profileCompleted: Boolean(user?.profileCompleted),
            profileValidated: Boolean(user?.profile?.profileValidated),
          };
          console.log(
            "[UnifiedMembershipSection] Profile state loaded:",
            profileState,
            "User data:",
            user
          );
          setUserProfile(profileState);
        } else {
          console.warn("[UnifiedMembershipSection] User data not found in response:", data);
          // Establecer estado por defecto si no hay datos
          setUserProfile({
            profileCompleted: false,
            profileValidated: false,
          });
        }
      } else {
        console.error("[UnifiedMembershipSection] Failed to load user profile:", response.status);
        // Establecer estado por defecto en caso de error
        setUserProfile({
          profileCompleted: false,
          profileValidated: false,
        });
      }
    } catch (error) {
      console.error("Error loading user profile:", error);
    }
  }, []);

  // Cargar cotizaciones del usuario
  const loadUserQuotations = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/quotations/user", {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        console.error("Error fetching quotations:", response.status);
        setQuotations([]);
        return;
      }

      const data = await response.json();

      if (data.success && data.data?.quotations) {
        const transformedQuotations: Quotation[] = data.data.quotations.map((q: any) => {
          const advisorAssignment = q.advisorQuotations?.[0];
          const advisor = advisorAssignment?.advisor;

          // Usar valores guardados en BD (prioridad) o valores de relaciones como fallback
          const membershipPrice = parseFloat(
            q.membershipPrice?.toString() || q.membership?.price?.toString() || "0"
          );
          const subtotalProducts = parseFloat(q.subtotalProducts?.toString() || "0");
          const subtotalServices = parseFloat(q.subtotalServices?.toString() || "0");
          const membershipDiscount = parseFloat(q.membershipDiscount?.toString() || "0");
          const contractDiscount = parseFloat(q.contractDiscount?.toString() || "0");
          const totalDiscount = parseFloat(q.totalDiscount?.toString() || "0");
          const totalBaseImpuesto = parseFloat(q.totalBaseImpuesto?.toString() || "0");
          const taxAmount = parseFloat(q.taxAmount?.toString() || "0");
          const grandTotal = parseFloat(q.grandTotal?.toString() || "0");
          const planDiscount = q.contractPlan?.discount || 0;

          // Para cotizaciones antiguas sin valores guardados, calcular desde relaciones
          let finalSubtotalProducts = subtotalProducts;
          let finalSubtotalServices = subtotalServices;
          let finalTotalBaseImpuesto = totalBaseImpuesto;
          let finalTaxAmount = taxAmount;
          let finalGrandTotal = grandTotal;

          if (subtotalProducts === 0 && q.quotationItems) {
            finalSubtotalProducts = q.quotationItems.reduce((sum: number, item: any) => {
              return sum + parseFloat(item.totalPrice || 0);
            }, 0);
          }

          if (subtotalServices === 0 && q.quotationServiceItems) {
            finalSubtotalServices = q.quotationServiceItems.reduce((sum: number, item: any) => {
              return sum + parseFloat(item.totalPrice || 0);
            }, 0);
          }

          if (totalBaseImpuesto === 0) {
            const membershipWithDiscount = membershipPrice - membershipDiscount;
            const productsServicesWithDiscount =
              finalSubtotalProducts + finalSubtotalServices - contractDiscount;
            finalTotalBaseImpuesto = membershipWithDiscount + productsServicesWithDiscount;
          }

          if (taxAmount === 0 && finalTotalBaseImpuesto > 0) {
            finalTaxAmount = finalTotalBaseImpuesto * 0.19;
          }

          if (grandTotal === 0 && finalTotalBaseImpuesto > 0) {
            finalGrandTotal = finalTotalBaseImpuesto + finalTaxAmount;
          }

          const subtotalBeforeTax = finalTotalBaseImpuesto;

          return {
            id: q.id,
            number: q.consecutiveNumber || q.id,
            consecutiveNumber: q.consecutiveNumber || q.id, // Asegurar que siempre esté disponible
            date: formatDateTime(new Date(q.createdAt)),
            membership: q.membership?.name || "Sin membresía",
            membershipPrice: membershipPrice,
            membershipDiscountPercent: q.membership?.discount || 0,
            plan: q.contractPlan?.name || "Sin plan",
            planDiscount: planDiscount,
            products:
              q.quotationItems?.map((item: any) => ({
                name: item.product?.name || "Producto",
                price: parseFloat(
                  item.unitPrice?.toString() || item.product?.basePrice?.toString() || "0"
                ),
              })) || [],
            services:
              q.quotationServiceItems?.map((item: any) => ({
                name: item.service?.name || "Servicio",
                price: parseFloat(
                  item.unitPrice?.toString() || item.service?.price?.toString() || "0"
                ),
                quantity: item.quantity || 1,
                unit: item.service?.pricingType === "PER_UNIT" ? "COP/Unidad" : "COP/mes",
              })) || [],
            productsSubtotal: finalSubtotalProducts,
            servicesSubtotal: finalSubtotalServices,
            membershipDiscount: membershipDiscount,
            contractDiscount: contractDiscount,
            totalDiscount: totalDiscount,
            subtotalBeforeTax: subtotalBeforeTax,
            iva: finalTaxAmount,
            total: finalGrandTotal,
            status: mapQuotationStatus(q.status),
            advisor: advisor
              ? {
                  name: advisor.user?.name || "Asesor asignado",
                  email: advisor.user?.email || "",
                }
              : undefined,
            clientName: q.clientName || q.user?.name,
            clientEmail: q.clientEmail || q.user?.email,
            clientPhone: q.clientPhone || q.user?.phone,
            clientCustomId: q.user?.customId || user?.customId,
          };
        });

        setQuotations(transformedQuotations);
      } else {
        setQuotations([]);
      }
    } catch (error) {
      console.error("Error loading quotations:", error);
      setQuotations([]);
    } finally {
      setLoading(false);
    }
  }, [user?.customId]);

  const loadMembershipInfo = useCallback(() => {
    if (user?.hasCompletedPurchase) {
      setCurrentMembership({
        name: "BÁSICO",
        status: "ACTIVA",
        startDate: user.purchaseDate ? new Date(user.purchaseDate) : null,
        endDate: user.purchaseDate
          ? new Date(new Date(user.purchaseDate).getTime() + 365 * 24 * 60 * 60 * 1000)
          : null,
        features: [
          "Acceso al Dashboard",
          "Soporte Técnico",
          "Actualizaciones Automáticas",
          "Backup en la Nube",
        ],
      });
    } else {
      setCurrentMembership(null);
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserProfile();
      loadUserQuotations();
      loadMembershipInfo();
    }
  }, [isAuthenticated, user, loadUserProfile, loadUserQuotations, loadMembershipInfo]);

  const mapQuotationStatus = (status: string): Quotation["status"] => {
    switch (status) {
      case "OPEN":
        return "PENDING_AUTHORIZATION";
      case "AUTHORIZED":
        return "AUTHORIZED";
      case "PAID":
        return "PAID";
      case "DISMISSED":
      case "EXPIRED":
        return "EXPIRED";
      default:
        return "PENDING_AUTHORIZATION";
    }
  };

  const handlePayment = (quotation: Quotation) => {
    setSelectedQuotation(quotation);
    setShowPaymentModal(true);
  };

  const handleViewDetail = (quotation: Quotation) => {
    setSelectedQuotation(quotation);
    setShowDetailModal(true);
  };

  const handleDownloadPDF = async (quotation: Quotation) => {
    // Preparar productos y servicios manteniendo estructura de objetos
    const productsArray: Array<{ name: string; price: number }> = Array.isArray(quotation.products)
      ? quotation.products.length > 0 && typeof quotation.products[0] === "string"
        ? (quotation.products as string[]).map((p: string) => ({ name: p, price: 0 }))
        : (quotation.products as Array<{ name: string; price: number }>)
      : [];

    const servicesArray: Array<{ name: string; price: number; quantity?: number; unit?: string }> =
      quotation.services && Array.isArray(quotation.services)
        ? quotation.services.length > 0 && typeof quotation.services[0] === "string"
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

    try {
      await generateQuotationPDF({
        number: quotation.consecutiveNumber || quotation.number || quotation.id,
        date: quotation.date,
        membership: quotation.membership,
        membershipPrice: quotation.membershipPrice,
        membershipDiscountPercent: quotation.membershipDiscountPercent,
        plan: quotation.plan,
        planDiscount: quotation.planDiscount,
        products: productsArray,
        services: servicesArray,
        productsSubtotal: quotation.productsSubtotal,
        servicesSubtotal: quotation.servicesSubtotal,
        membershipDiscount: quotation.membershipDiscount,
        contractDiscount: quotation.contractDiscount,
        totalDiscount: quotation.totalDiscount,
        subtotalBeforeTax: quotation.subtotalBeforeTax,
        iva: quotation.iva,
        total: quotation.total,
        status: quotation.status,
        clientName: quotation.clientName,
        clientEmail: quotation.clientEmail,
        clientPhone: quotation.clientPhone,
        clientCustomId: quotation.clientCustomId,
        advisor: quotation.advisor,
      });
    } catch (error) {
      console.error("Error al generar PDF:", error);
      toast.error("Error al generar el PDF", {
        description: "Por favor, inténtalo de nuevo.",
      });
    }
  };

  const handleAuthorize = async (quotation: Quotation) => {
    console.log("handleAuthorize called for quotation:", quotation.id);
    console.log("User role:", user?.role);

    // IMPORTANTE: Los clientes NO pueden generar PINs, solo validarlos
    // Si el usuario es cliente (USPL, USPR, USST), debe usar el modal de validación

    // Verificar si el usuario tiene el perfil completo
    if (!userProfile?.profileCompleted) {
      setSelectedQuotation(quotation); // Guardar la cotización para cuando complete el perfil
      setShowCompleteProfileModal(true);
      return;
    }

    // Si el perfil no está validado, mostrar mensaje más prominente
    if (!userProfile?.profileValidated) {
      toast.info("⏳ Documentos en revisión", {
        description:
          "Tu asesor está revisando tus documentos. Una vez validados, podrás autorizar esta cotización con PIN. Si hay algún problema, el asesor te notificará para que puedas corregirlos.",
        duration: 10000, // 10 segundos para que el usuario pueda leer el mensaje completo
      });
      return;
    }

    // Abrir modal para que el cliente ingrese el PIN recibido por email
    // NO intentar generar el PIN - eso solo lo hacen asesores/admins
    console.log("Opening ValidatePINModal for quotation:", quotation.id);
    setSelectedQuotation(quotation);
    setShowValidatePINModal(true);
  };

  const handleProfileComplete = () => {
    loadUserProfile();
    loadUserQuotations();
  };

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "AUTHORIZED":
        return <CheckCircle className="w-4 h-4" />;
      case "PENDING_AUTHORIZATION":
        return <Clock className="w-4 h-4" />;
      case "PAID":
        return <CheckCircle className="w-4 h-4" />;
      case "EXPIRED":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "AUTHORIZED":
        return t("quotationManagement.status.authorized");
      case "PENDING_AUTHORIZATION":
        return t("quotationManagement.status.pendingAuthorization");
      case "PAID":
        return t("quotationManagement.status.paid");
      case "EXPIRED":
        return t("quotationManagement.status.expired");
      default:
        return t("quotationManagement.status.unknown");
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  const hasCompletedPurchase = user?.hasCompletedPurchase || false;

  return (
    <section
      id="gestion-membresia"
      className={`py-12 bg-gradient-to-br from-slate-50 to-blue-50 relative overflow-hidden ${className}`}
    >
      {/* Decoración de fondo */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5"></div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Header de la sección */}
        <motion.div
          id="gestion-cotizaciones"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-3">
            {t("quotationManagement.title")}
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {hasCompletedPurchase
              ? t("quotationManagement.subtitle.withPurchase")
              : t("quotationManagement.subtitle.withoutPurchase")}
          </p>
        </motion.div>

        {/* Tabs de Cotizaciones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8"
        >
          <Tabs defaultValue="quotations" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl p-1">
              <TabsTrigger value="quotations" className="flex items-center space-x-2">
                <FileText className="w-4 h-4" />
                <span>{t("quotationManagement.tabs.quotations")}</span>
              </TabsTrigger>
              <TabsTrigger value="pending" className="flex items-center space-x-2">
                <Clock className="w-4 h-4" />
                <span>{t("quotationManagement.tabs.pending")}</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>{t("quotationManagement.tabs.history")}</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="quotations" className="mt-8">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-slate-800">
                    {t("quotationManagement.yourQuotations", { count: quotations.length })}
                    {quotations.length === 1 ? " abierta" : " abiertas"}
                  </h3>
                </div>

                {loading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">{t("quotationManagement.loading")}</p>
                  </div>
                ) : quotations.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                    <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600 mb-4">{t("quotationManagement.noQuotations")}</p>
                    <Button
                      onClick={() => onNavigate("membresia")}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {t("quotationManagement.generateNew")}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-6">
                    {quotations.map((quotation) => (
                      <motion.div
                        key={quotation.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                      >
                        <Card className="border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300">
                          <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3 flex-wrap gap-2">
                                <CardTitle className="text-lg font-semibold text-slate-800">
                                  {quotation.number}
                                </CardTitle>
                                <Badge
                                  className={`${getStatusColor(quotation.status)} flex items-center space-x-1`}
                                >
                                  {getStatusIcon(quotation.status)}
                                  <span>{getStatusText(quotation.status)}</span>
                                </Badge>
                                {/* Badge de documentos enviados */}
                                {userProfile?.profileCompleted &&
                                  !userProfile?.profileValidated && (
                                    <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-[10px] font-medium px-2 py-0.5 flex items-center gap-1">
                                      <FileText className="w-3 h-3" />
                                      Documentos enviados
                                    </Badge>
                                  )}
                              </div>
                              <span className="text-sm text-slate-500">
                                {t("quotationManagement.date")}: {quotation.date}
                              </span>
                            </div>
                          </CardHeader>

                          <CardContent className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-medium text-slate-700 mb-2">
                                  {t("quotationManagement.details")}:
                                </h4>
                                <div className="space-y-1 text-sm text-slate-600">
                                  {quotation.membership !== "Sin membresía" && (
                                    <p>
                                      📋 {quotation.membership} + {quotation.plan}
                                    </p>
                                  )}
                                  {quotation.products.length > 0 && (
                                    <>
                                      {quotation.products.map((product, index) => (
                                        <p key={`product-${index}`}>
                                          📦{" "}
                                          {typeof product === "string"
                                            ? product
                                            : product.name || "Producto"}
                                        </p>
                                      ))}
                                    </>
                                  )}
                                  {quotation.services.length > 0 && (
                                    <>
                                      {quotation.services.map((service, index) => (
                                        <p key={`service-${index}`}>
                                          🔧{" "}
                                          {typeof service === "string"
                                            ? service
                                            : service.name || "Servicio"}
                                        </p>
                                      ))}
                                    </>
                                  )}
                                </div>
                              </div>

                              <div>
                                <h4 className="font-medium text-slate-700 mb-2">
                                  {t("quotationManagement.total")}:
                                </h4>
                                <p className="text-2xl font-bold text-blue-600">
                                  ${Math.round(quotation.total).toLocaleString("es-CO")}
                                </p>
                              </div>
                            </div>

                            {quotation.advisor && (
                              <div className="bg-slate-50 rounded-lg p-3">
                                <p className="text-sm text-slate-600">
                                  <span className="font-medium">
                                    {t("quotationManagement.advisor")}:
                                  </span>{" "}
                                  {quotation.advisor.name} ({quotation.advisor.email})
                                </p>
                              </div>
                            )}

                            <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center space-x-2"
                                onClick={() => handleViewDetail(quotation)}
                              >
                                <Eye className="w-4 h-4" />
                                <span>{t("quotationManagement.actions.viewDetail")}</span>
                              </Button>

                              <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center space-x-2"
                                onClick={() => handleDownloadPDF(quotation)}
                              >
                                <Download className="w-4 h-4" />
                                <span>{t("quotationManagement.actions.downloadPDF")}</span>
                              </Button>

                              {quotation.status === "PENDING_AUTHORIZATION" && (
                                <div className="flex flex-col items-end gap-2">
                                  {/* Mostrar badge si perfil está en revisión */}
                                  {userProfile?.profileCompleted &&
                                    !userProfile?.profileValidated && (
                                      <>
                                        <Badge className="bg-amber-100 text-amber-800 text-[10px] font-medium px-2 py-0.5 flex items-center gap-1">
                                          <Clock className="w-3 h-3" />
                                          Esperando validación del asesor
                                        </Badge>
                                        <p className="text-xs text-amber-700 text-right max-w-[200px]">
                                          Tu asesor está revisando tus documentos. Una vez
                                          validados, podrás autorizar con PIN.
                                        </p>
                                      </>
                                    )}
                                  <Button
                                    onClick={() => handleAuthorize(quotation)}
                                    disabled={
                                      userProfile?.profileCompleted &&
                                      !userProfile?.profileValidated
                                    }
                                    className={`flex items-center space-x-2 ${
                                      userProfile?.profileCompleted &&
                                      !userProfile?.profileValidated
                                        ? "bg-gray-400 cursor-not-allowed opacity-70"
                                        : "bg-yellow-600 hover:bg-yellow-700"
                                    }`}
                                    title={
                                      userProfile?.profileCompleted &&
                                      !userProfile?.profileValidated
                                        ? "No puedes autorizar hasta que el asesor valide tus documentos. Si hay algún problema, el asesor te notificará para que puedas corregirlos."
                                        : ""
                                    }
                                  >
                                    {userProfile?.profileCompleted &&
                                    !userProfile?.profileValidated ? (
                                      <>
                                        <Clock className="w-4 h-4" />
                                        <span>Esperando Validación</span>
                                      </>
                                    ) : (
                                      <>
                                        <CheckCircle className="w-4 h-4" />
                                        <span>{t("quotationManagement.actions.authorize")}</span>
                                      </>
                                    )}
                                  </Button>
                                </div>
                              )}

                              {quotation.status === "AUTHORIZED" && (
                                <Button
                                  onClick={() => handlePayment(quotation)}
                                  className="flex items-center space-x-2 bg-green-600 hover:bg-green-700"
                                >
                                  <CreditCard className="w-4 h-4" />
                                  <span>{t("quotationManagement.actions.payNow")}</span>
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="pending" className="mt-8">
              <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                <Clock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">{t("quotationManagement.noPendingPayments")}</p>
              </div>
            </TabsContent>

            <TabsContent value="history" className="mt-8">
              <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                <CheckCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">{t("quotationManagement.noPaymentHistory")}</p>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>

        {/* Sección de Membresía Activa - Solo para usuarios con compra completada */}
        {hasCompletedPurchase && currentMembership && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Info de Membresía */}
              <div className="lg:col-span-3">
                <Card className="shadow-lg rounded-xl border border-slate-200 bg-white hover:shadow-xl transition-shadow duration-300 h-full">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                        <CreditCard className="w-5 h-5 text-white" />
                      </div>
                      Tu Membresía Actual
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 bg-gradient-to-r from-blue-50 via-purple-50 to-blue-50 rounded-xl border border-blue-100">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-slate-900 mb-2">
                          {currentMembership.name}
                        </h3>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                          <p className="text-sm font-semibold text-green-700 flex items-center gap-1.5">
                            <CheckCircle className="w-4 h-4" /> Activa
                          </p>
                        </div>
                      </div>
                      {(currentMembership.startDate || currentMembership.endDate) && (
                        <div className="text-left sm:text-right space-y-1">
                          {currentMembership.startDate && (
                            <p className="text-xs text-slate-600">
                              <span className="font-medium">Desde:</span>{" "}
                              {currentMembership.startDate.toLocaleDateString("es-CO", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </p>
                          )}
                          {currentMembership.endDate && (
                            <p className="text-xs text-slate-600">
                              <span className="font-medium">Hasta:</span>{" "}
                              {currentMembership.endDate.toLocaleDateString("es-CO", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {currentMembership.features.length > 0 && (
                      <div>
                        <h4 className="text-base font-semibold text-slate-800 mb-3 flex items-center gap-2">
                          <Star className="w-4 h-4 text-blue-600" />
                          Beneficios Incluidos:
                        </h4>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {currentMembership.features.map((feature, index) => (
                            <li
                              key={index}
                              className="flex items-center gap-2.5 p-2.5 rounded-lg bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all duration-200"
                            >
                              <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                              <span className="text-sm text-slate-700 leading-relaxed">
                                {feature}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Acciones Rápidas - Compactas y atractivas */}
              <div className="lg:col-span-2 flex flex-col gap-2.5">
                {/* Actualizar Membresía - Destacada */}
                <motion.div whileHover={{ scale: 1.01, y: -2 }} transition={{ duration: 0.2 }}>
                  <Card className="shadow-md rounded-lg border-2 border-amber-200 bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 hover:shadow-lg hover:border-amber-400 transition-all duration-300 cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-400/15 to-transparent rounded-full blur-xl"></div>
                    <CardContent className="p-3.5 relative z-10">
                      <button
                        onClick={() => onNavigate("membresia")}
                        className="w-full flex items-center gap-3 group"
                      >
                        <div className="w-11 h-11 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-105 transition-transform">
                          <TrendingUp className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                              Actualizar Membresía
                            </h3>
                            <Badge className="bg-amber-600 text-white text-[10px] font-semibold px-1.5 py-0.5">
                              Recomendado
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-600 leading-snug mb-1.5">
                            Mejora tu plan y obtén más beneficios
                          </p>
                          <div className="flex items-center text-amber-700 font-semibold text-xs group-hover:gap-1.5 transition-all">
                            <span>Explorar planes</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                      </button>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Comprar Productos */}
                <motion.div whileHover={{ scale: 1.01, y: -2 }} transition={{ duration: 0.2 }}>
                  <Card className="shadow-md rounded-lg border-2 border-purple-200 bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 hover:shadow-lg hover:border-purple-400 transition-all duration-300 cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-400/15 to-transparent rounded-full blur-xl"></div>
                    <CardContent className="p-3.5 relative z-10">
                      <button
                        onClick={() => onNavigate("productos")}
                        className="w-full flex items-center gap-3 group"
                      >
                        <div className="w-11 h-11 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-105 transition-transform">
                          <ShoppingCart className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-purple-700 transition-colors">
                            Comprar Productos
                          </h3>
                          <p className="text-xs text-slate-600 leading-snug mb-1.5">
                            Amplía tu catálogo con productos adicionales
                          </p>
                          <div className="flex items-center text-purple-700 font-semibold text-xs group-hover:gap-1.5 transition-all">
                            <span>Ver productos</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                      </button>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Contratar Servicios */}
                <motion.div whileHover={{ scale: 1.01, y: -2 }} transition={{ duration: 0.2 }}>
                  <Card className="shadow-md rounded-lg border-2 border-blue-200 bg-gradient-to-br from-blue-50 via-cyan-50 to-blue-50 hover:shadow-lg hover:border-blue-400 transition-all duration-300 cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-400/15 to-transparent rounded-full blur-xl"></div>
                    <CardContent className="p-3.5 relative z-10">
                      <button
                        onClick={() => onNavigate("servicios")}
                        className="w-full flex items-center gap-3 group"
                      >
                        <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-105 transition-transform">
                          <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                              Contratar Servicios
                            </h3>
                            <Badge className="bg-blue-600 text-white text-[10px] font-semibold px-1.5 py-0.5">
                              Nuevo
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-600 leading-snug mb-1.5">
                            Accede a servicios profesionales personalizados
                          </p>
                          <div className="flex items-center text-blue-700 font-semibold text-xs group-hover:gap-1.5 transition-all">
                            <span>Explorar servicios</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                      </button>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Modal de Pago */}
      {showPaymentModal && selectedQuotation && (
        <PaymentModal
          quotation={{
            ...selectedQuotation,
            products: Array.isArray(selectedQuotation.products)
              ? selectedQuotation.products.length > 0 &&
                typeof selectedQuotation.products[0] === "string"
                ? (selectedQuotation.products as string[])
                : (selectedQuotation.products as Array<{ name: string; price?: number }>).map(
                    (p) => p.name
                  )
              : [],
          }}
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
        />
      )}

      {/* Modal de Detalle */}
      {showDetailModal && selectedQuotation && (
        <QuotationDetailModal
          quotation={selectedQuotation}
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
        />
      )}

      {/* Modal para completar perfil */}
      <CompleteProfileModal
        isOpen={showCompleteProfileModal}
        onClose={() => {
          setShowCompleteProfileModal(false);
          setSelectedQuotation(null);
        }}
        onComplete={() => {
          setShowCompleteProfileModal(false);
          loadUserProfile();
          loadUserQuotations();
          // NO intentar autorizar automáticamente - el usuario debe esperar validación del perfil
          // El PIN se generará automáticamente cuando un asesor/admin valide el perfil
        }}
        initialData={{
          email: user?.email,
        }}
        quotationData={
          selectedQuotation
            ? {
                clientName: selectedQuotation.clientName,
                clientEmail: selectedQuotation.clientEmail,
                clientPhone: selectedQuotation.clientPhone,
              }
            : undefined
        }
        quotationId={selectedQuotation?.id}
      />

      {/* Modal para validar PIN (cliente) */}
      {selectedQuotation && (
        <ValidatePINModal
          isOpen={showValidatePINModal}
          onClose={() => {
            setShowValidatePINModal(false);
            setSelectedQuotation(null);
          }}
          quotationId={selectedQuotation.id}
          quotationNumber={selectedQuotation.consecutiveNumber || selectedQuotation.number}
          onSuccess={() => {
            setShowValidatePINModal(false);
            loadUserQuotations();
            toast.success("✅ Cotización autorizada", {
              description:
                "Tu cotización ha sido autorizada exitosamente. Puedes proceder al pago.",
            });
          }}
        />
      )}
    </section>
  );
}
