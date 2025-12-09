"use client";

import React, { useState, useEffect, useMemo, useCallback, memo } from "react";
import { CheckCircle, Calendar, Package, Wrench } from "lucide-react";
import { MembershipPlan, Product, ServiceItem } from "@/types/membership";
import OptimizedImage from "@/components/ui/OptimizedImage";
import Image from "next/image";
import { EmailPhoneForm } from "@/components/marketing/EmailPhoneForm";
import { QuickRegistrationModal } from "@/components/auth/QuickRegistrationModal";
import { useQuotationStore } from "@/stores/quotation-store";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useI18n } from "@/hooks/useI18n";

interface QuotationTabProps {
  selectedPlan: MembershipPlan | null;
  onClose?: () => void;
}

const QuotationTabComponent: React.FC<QuotationTabProps> = ({ selectedPlan, onClose }) => {
  const { t } = useI18n();
  const router = useRouter();

  // Función helper para obtener la clave de traducción de un servicio
  const getServiceTranslationKey = (serviceId: string, serviceName?: string): string => {
    // Los IDs de servicios tienen formato: "soporte-001", "prof-001", "cap-001", etc.
    // O pueden ser CUIDs de la base de datos
    const idLower = serviceId.toLowerCase();
    const nameLower = (serviceName || "").toLowerCase();

    // Si el ID tiene el formato conocido (soporte-xxx, prof-xxx, cap-xxx)
    if (idLower.startsWith("soporte-")) return idLower;
    if (idLower.startsWith("prof-")) return idLower;
    if (idLower.startsWith("cap-")) return idLower;

    // Si es un CUID, intentar mapear por nombre del servicio
    if (serviceName) {
      // Servicios de soporte
      if (nameLower.includes("consulta de soporte")) return "soporte-001";
      if (nameLower.includes("soporte continuo")) return "soporte-002";
      if (nameLower.includes("montaje tipo 1")) return "soporte-003";
      if (nameLower.includes("montaje tipo 2")) return "soporte-004";
      if (nameLower.includes("montaje tipo 3")) return "soporte-005";

      // Servicios profesionales
      if (
        nameLower.includes("asesoría empresarial para diagnóstico") ||
        nameLower.includes("business advisory for diagnosis")
      )
        return "prof-001";
      if (
        nameLower.includes("asesoría contable/tributaria/jurídica") ||
        nameLower.includes("accounting/tax/legal advisory")
      )
        return "prof-002";
      if (
        nameLower.includes("análisis, configuración y estructuración") ||
        nameLower.includes("analysis, configuration and project structuring")
      )
        return "prof-003";
      if (
        nameLower.includes("marketing - medios y estrategias") ||
        nameLower.includes("marketing - media and strategies")
      )
        return "prof-004";
      if (nameLower.includes("servicios técnicos") || nameLower.includes("technical services"))
        return "prof-005";

      // Servicios de capacitación
      if (
        nameLower.includes("sistema contable amaxoft") ||
        nameLower.includes("amaxoft accounting system")
      )
        return "cap-001";
      if (nameLower.includes("sistemas pos amaxoft") || nameLower.includes("amaxoft pos systems"))
        return "cap-002";
      if (nameLower.includes("sistema adm amaxoft") || nameLower.includes("amaxoft adm system"))
        return "cap-003";
      if (
        nameLower.includes("análisis contable - financiero gerencial") ||
        nameLower.includes("accounting analysis - financial management")
      )
        return "cap-004";
      if (nameLower.includes("pmp - gerencia") && !nameLower.includes("ágil")) return "cap-005";
      if (nameLower.includes("pmp ágil") || nameLower.includes("agile pmp")) return "cap-006";
    }

    // Fallback: devolver el ID original y usar defaultValue
    return serviceId;
  };
  const { setUser, checkAuth, user } = useAuthStore();
  const { selectedMembership, selectedContractPlan, selectedProducts, selectedServices } =
    useQuotationStore();

  const [showEmailPhoneForm, setShowEmailPhoneForm] = useState(false);
  const [showQuickRegistrationModal, setShowQuickRegistrationModal] = useState(false);
  const [temporaryQuotationCreated, setTemporaryQuotationCreated] = useState(false);
  const [temporaryQuotationFirstName, setTemporaryQuotationFirstName] = useState<string>("");
  const [temporaryQuotationLastName, setTemporaryQuotationLastName] = useState<string>("");
  const [temporaryQuotationEmail, setTemporaryQuotationEmail] = useState<string>("");
  const [temporaryQuotationPhone, setTemporaryQuotationPhone] = useState<string>("");

  // Función para generar cotización temporal
  const handleGenerateTemporaryQuotation = async () => {
    // Validar que hay datos para generar cotización
    if (!selectedMembership && selectedServices.length === 0) {
      toast.error(t("tabs.quotation.incompleteData"), {
        description: t("tabs.quotation.selectMembershipOrService"),
      });
      return;
    }

    if (selectedMembership && !selectedContractPlan?.id) {
      toast.error(t("tabs.quotation.incompleteData"), {
        description: t("tabs.quotation.selectContractPlanError"),
      });
      return;
    }

    // Preparar productos/servicios
    let productsArray: { productId: string; quantity: number; unitPrice: number }[] = [];

    if (!selectedMembership) {
      // Flujo sin membresía: solo servicios
      productsArray = selectedServices.map((service) => ({
        productId: service.id,
        quantity: service.quantity || 1,
        unitPrice: service.price,
      }));
    } else {
      // Flujo con membresía: productos + servicios
      if (selectedProducts.length > 0) {
        productsArray = selectedProducts.map((product) => ({
          productId: product.id,
          quantity: 1,
          unitPrice: product.basePrice || 0,
        }));
      }

      // Agregar servicios si hay
      if (selectedServices.length > 0) {
        const servicesArray = selectedServices.map((service) => ({
          productId: service.id,
          quantity: service.quantity || 1,
          unitPrice: service.price,
        }));
        productsArray = [...productsArray, ...servicesArray];
      }

      // Si no hay productos ni servicios, el array queda vacío
      // La cotización puede existir solo con membresía, sin items de productos
    }

    // Solicitar email y teléfono para la cotización temporal
    setShowEmailPhoneForm(true);
  };

  // Función que se ejecuta después de que el usuario proporciona sus datos
  const handleContinueAfterEmailPhone = async (
    firstName: string,
    lastName: string,
    email: string,
    phone: string
  ) => {
    // Validar nuevamente antes de enviar (por si acaso el estado cambió)
    if (selectedMembership && !selectedContractPlan?.id) {
      toast.error(t("tabs.quotation.incompleteData"), {
        description: t("tabs.quotation.selectContractPlanBeforeContinue"),
        duration: 5000,
      });
      setShowEmailPhoneForm(false);
      return;
    }

    setTemporaryQuotationFirstName(firstName);
    setTemporaryQuotationLastName(lastName);
    setTemporaryQuotationEmail(email);
    setTemporaryQuotationPhone(phone);
    setShowEmailPhoneForm(false);

    // Preparar productos (solo productos, no servicios)
    let productsArray: { productId: string; quantity: number; unitPrice: number }[] = [];

    if (selectedMembership && selectedProducts.length > 0) {
      productsArray = selectedProducts.map((product) => ({
        productId: product.id,
        quantity: 1,
        unitPrice: product.basePrice || 0,
      }));
    }

    // Preparar servicios en un array separado
    let servicesArray: { serviceId: string; quantity: number; unitPrice: number }[] = [];

    if (selectedServices.length > 0) {
      servicesArray = selectedServices.map((service) => ({
        serviceId: service.id,
        quantity: service.quantity || 1,
        unitPrice: service.price,
      }));
    }

    // Preparar datos de la cotización temporal
    // IMPORTANTE: Si hay membresía, contractPlanId NO debe ser null
    const quotationData = {
      membershipId: selectedMembership?.id || null,
      contractPlanId: selectedMembership?.id
        ? selectedContractPlan?.id || undefined // Si hay membresía, enviar undefined en lugar de null
        : null, // Si no hay membresía, null está bien
      products: productsArray,
      services: servicesArray,
      clientEmail: email,
      clientPhone: phone,
      clientName: `${firstName} ${lastName}`.trim() || email.split("@")[0], // Usar nombre completo o parte del email
    };

    try {
      const loadingToast = toast.loading(t("tabs.quotation.generating"), {
        description: t("tabs.quotation.generatingDescription"),
      });

      // Llamar al endpoint de cotizaciones temporales
      const quotationResponse = await fetch("/api/quotations/temporary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(quotationData),
      });

      toast.dismiss(loadingToast);

      const quotationResult = await quotationResponse.json();

      if (!quotationResponse.ok || !quotationResult.success) {
        toast.error(t("tabs.quotation.error"), {
          description: quotationResult.error || t("tabs.quotation.error"),
          duration: 5000,
        });
        return;
      }

      // Cotización temporal creada exitosamente
      setTemporaryQuotationCreated(true);
      toast.success("¡Cotización generada!", {
        description: "Regístrate para ver el estado y recibir actualizaciones",
        duration: 3000,
      });

      // Mostrar modal de registro rápido
      setShowQuickRegistrationModal(true);
    } catch (error) {
      toast.error(t("tabs.quotation.error"), {
        description: "Ocurrió un error inesperado",
        duration: 5000,
      });
    }
  };

  // Función que se ejecuta después del registro exitoso
  const handleRegistrationSuccess = async () => {
    setShowQuickRegistrationModal(false);

    // La cotización temporal se vinculará automáticamente en el backend
    // cuando el usuario se registre (por email/teléfono)

    toast.success("¡Registro exitoso!", {
      description: "Tu cotización ha sido vinculada a tu cuenta",
      duration: 3000,
    });

    // Recargar para actualizar el estado de autenticación
    setTimeout(() => {
      router.push("/");
      window.location.reload();
    }, 1500);
  };

  // Obtener funciones del store
  const { debouncedSaveCurrentMembershipData, setSelectedMembership } = useQuotationStore();

  // Sincronizar con la membresía seleccionada (solo si hay selectedPlan)
  useEffect(() => {
    if (selectedPlan && selectedPlan.id !== selectedMembership?.id) {
      setSelectedMembership(selectedPlan);
      // NO cargar datos del LocalStorage automáticamente
      // Los datos se cargarán solo cuando el usuario navegue dentro de la membresía
    }
    // Si selectedPlan es null y hay selectedMembership, limpiar (flujo sin membresía)
    if (!selectedPlan && selectedMembership) {
      // No limpiar automáticamente, permitir que el usuario continúe
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPlan?.id, selectedMembership?.id]);

  // Guardar datos automáticamente cuando cambien (con debounce)
  useEffect(() => {
    if (selectedMembership?.id && (selectedContractPlan || selectedProducts.length > 0)) {
      debouncedSaveCurrentMembershipData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMembership?.id, selectedContractPlan?.id, selectedProducts.length]);
  const formatCOP = (value: number) => {
    try {
      return `$${value.toLocaleString("es-CO")}`;
    } catch {
      return `$${String(value)}`;
    }
  };

  // Función helper para obtener la unidad de medida según el tipo de precio
  const getServiceUnitLabel = (pricingType?: string): string => {
    switch (pricingType) {
      case "PER_HOUR":
        return "COP/hora";
      case "PER_MONTH":
        return "COP/mes";
      case "PER_MODULE":
        return "COP/módulo";
      case "FIXED":
      default:
        return "COP/Unidad";
    }
  };

  // Función para aplicar el color de la membresía al icono usando filtro CSS
  const getColorFilter = (hexColor: string) => {
    // Mapeo de colores conocidos a filtros CSS predefinidos para mejor precisión
    const colorFilters: Record<string, string> = {
      "#166099":
        "brightness(0) saturate(100%) invert(27%) sepia(98%) saturate(3180%) hue-rotate(197deg) brightness(98%) contrast(93%)", // Azul BÁSICA
      "#cc131c":
        "brightness(0) saturate(100%) invert(15%) sepia(98%) saturate(3180%) hue-rotate(340deg) brightness(98%) contrast(93%)", // Rojo PRO
      "#3698d0":
        "brightness(0) saturate(100%) invert(52%) sepia(98%) saturate(3180%) hue-rotate(197deg) brightness(98%) contrast(93%)", // Azul claro PLUS
    };

    // Si tenemos un filtro predefinido, usarlo
    if (colorFilters[hexColor]) {
      return colorFilters[hexColor];
    }

    // Si no, usar un filtro genérico basado en el color
    // Convertir hex a RGB
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);

    // Calcular valores para el filtro
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let hue = 0;
    if (delta !== 0) {
      if (max === r) {
        hue = ((g - b) / delta) % 6;
      } else if (max === g) {
        hue = (b - r) / delta + 2;
      } else {
        hue = (r - g) / delta + 4;
      }
    }
    hue = Math.round(hue * 60);
    if (hue < 0) hue += 360;

    const saturation = max === 0 ? 0 : Math.round((delta / max) * 100);
    const brightness = Math.round((max / 255) * 100);

    return `brightness(0) saturate(100%) sepia(${saturation}%) saturate(${brightness}%) hue-rotate(${hue - 60}deg) brightness(${brightness / 100}) contrast(1.2)`;
  };

  // Calcular precios con descuentos - SIGUIENDO EL FORMATO DE LA IMAGEN
  const calculatePricing = useCallback(() => {
    // Validar que selectedProducts y selectedServices sean arrays válidos
    const hasProducts = Array.isArray(selectedProducts) && selectedProducts.length > 0;
    const hasServices = Array.isArray(selectedServices) && selectedServices.length > 0;

    // 1. Membresía
    const membershipPrice = selectedMembership?.price || 0;
    const membershipDiscountPercent = selectedMembership?.discount || 0;

    // 2. Plan de Contrato (si existe)
    const contractDiscountPercent = selectedContractPlan?.discount || 0;

    // 3. Productos y Servicios (combinados)
    const subtotalProducts = hasProducts
      ? selectedProducts.reduce((sum, product) => {
          return sum + (product?.basePrice || 0);
        }, 0)
      : 0;

    const subtotalServices = hasServices
      ? selectedServices.reduce((sum, service) => {
          const servicePrice = service?.price || 0;
          const quantity = service?.quantity || 1;
          return sum + servicePrice * quantity;
        }, 0)
      : 0;

    const totalProductsAndServices = subtotalProducts + subtotalServices;

    // 4. Descuentos: membresía sobre membresía, plan sobre productos + servicios
    const membershipDiscount = membershipPrice * (membershipDiscountPercent / 100);
    const contractDiscount = selectedContractPlan
      ? totalProductsAndServices * (contractDiscountPercent / 100)
      : 0;
    const totalDiscounts = membershipDiscount + contractDiscount;

    // 5. Total Base de Impuesto = Membresía con descuento + (Productos + Servicios con descuento del plan)
    const membershipWithDiscount = membershipPrice - membershipDiscount;
    const productsAndServicesWithDiscount = totalProductsAndServices - contractDiscount;
    const totalBaseImpuesto = membershipWithDiscount + productsAndServicesWithDiscount;

    // 6. IVA (19%) sobre Total Base de Impuesto
    const taxRate = 0.19;
    const ivaAmount = totalBaseImpuesto * taxRate;

    // 7. Total a Pagar = Total Base + IVA
    const totalToPay = totalBaseImpuesto + ivaAmount;

    return {
      // Básicos
      membershipPrice,
      membershipDiscountPercent,
      contractDiscountPercent,

      // Productos y Servicios
      subtotalProducts,
      subtotalServices,
      totalProductsAndServices,

      // Descuentos
      membershipDiscount,
      contractDiscount,
      totalDiscounts,

      // Impuestos
      totalBaseImpuesto,
      ivaAmount,

      // Final
      totalToPay,
    };
  }, [selectedMembership, selectedContractPlan, selectedProducts, selectedServices]);

  const pricing = useMemo(() => calculatePricing(), [calculatePricing]);

  // Validar que si hay membresía, también haya plan de contrato
  const isMissingContractPlan = Boolean(selectedMembership && !selectedContractPlan?.id);

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              {t("tabs.quotation.customQuoteTitle")}
            </h3>
            <p className="text-slate-600 text-base max-w-2xl mx-auto">
              {t("tabs.quotation.customQuoteSubtitle")}
            </p>
          </div>

          {/* Advertencia si falta plan de contrato */}
          {isMissingContractPlan && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-6 shadow-lg">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-6 w-6 text-amber-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <div className="ml-3 flex-1">
                    <h4 className="text-lg font-semibold text-amber-800 mb-2">
                      {t("tabs.quotation.selectContractPlan")}
                    </h4>
                    <p className="text-amber-700 mb-4">
                      {t("tabs.quotation.selectContractPlanWarning")}
                    </p>
                    <button
                      onClick={() => {
                        // Navegar a la pestaña de plan de contrato
                        const { setActiveTab } = useQuotationStore.getState();
                        setActiveTab("contract");
                      }}
                      className="inline-flex items-center px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg transition-colors"
                    >
                      <Calendar className="w-5 h-5 mr-2" />
                      {t("tabs.quotation.selectContractPlan")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="max-w-4xl mx-auto space-y-4">
            {/* Resumen de Membresía - Solo mostrar si hay membresía */}
            {selectedMembership && (
              <div className="bg-white rounded-xl p-4 shadow-lg border border-slate-200">
                <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
                  {selectedMembership?.name === "PRO" ||
                  selectedMembership?.name?.includes("PRO") ? (
                    <OptimizedImage
                      src="/optimized/estrella_sm.webp"
                      alt="Icono Pro"
                      width={20}
                      height={20}
                      className="w-5 h-5 mr-2 object-contain"
                    />
                  ) : selectedMembership?.name === "PLUS" ||
                    selectedMembership?.name?.includes("PLUS") ? (
                    <OptimizedImage
                      src="/optimized/diamondPlus_sm.webp"
                      alt="Icono Plus"
                      width={20}
                      height={20}
                      className="w-5 h-5 mr-2 object-contain"
                      style={{
                        filter: getColorFilter(selectedMembership?.color || "#166099"),
                      }}
                    />
                  ) : (
                    <CheckCircle className="w-5 h-5 mr-2 text-blue-600" />
                  )}
                  {t("tabs.quotation.selectedMembership")}
                </h4>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-base font-semibold text-slate-800">
                      {selectedMembership?.name || t("tabs.quotation.membership")}
                    </p>
                    <p className="text-slate-600 text-sm">
                      {formatCOP(selectedMembership?.price || 0)} {t("tabs.quotation.units.year")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className="text-xl font-bold"
                      style={{ color: selectedMembership?.color || "#166099" }}
                    >
                      {formatCOP(selectedMembership?.price || 0)} {t("tabs.quotation.units.year")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Resumen de Plan de Contrato */}
            {selectedContractPlan && (
              <div className="bg-white rounded-xl p-4 shadow-lg border border-slate-200">
                <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
                  <Calendar
                    className="w-5 h-5 mr-2"
                    style={{ color: selectedMembership?.color || "#166099" }}
                  />
                  {t("tabs.quotation.selectedContractPlan")}
                </h4>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-base font-semibold text-slate-800">
                      {selectedContractPlan.name}
                    </p>
                    <p className="text-slate-600 text-sm">
                      {selectedContractPlan.duration} {t("tabs.contract.months")}{" "}
                      {t("tabs.contract.duration")}
                    </p>
                    {selectedContractPlan.discount > 0 && (
                      <span className="inline-block bg-green-100 text-green-600 px-2 py-0.5 rounded-full text-xs font-semibold mt-1">
                        {selectedContractPlan.discount}% {t("tabs.contract.discount")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Resumen de Productos */}
            <div className="bg-white rounded-xl p-4 shadow-lg border border-slate-200">
              <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
                <Package
                  className="w-5 h-5 mr-2"
                  style={{ color: selectedMembership?.color || "#166099" }}
                />
                {t("tabs.quotation.selectedProductsCount", { count: selectedProducts.length })}
              </h4>
              {selectedProducts && selectedProducts.length > 0 ? (
                <div className="space-y-2">
                  {selectedProducts.map((product, index) => {
                    // Validar que el producto sea válido
                    if (!product || !product.name || typeof product.basePrice !== "number") {
                      return null;
                    }

                    return (
                      <div
                        key={product.id || index}
                        className="flex justify-between items-center p-2 bg-slate-50 rounded-lg gap-3"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {/* Imagen del producto */}
                          {product.image && (
                            <div className="flex-shrink-0">
                              <div className="relative w-12 h-12 rounded-lg overflow-hidden shadow-md bg-slate-100">
                                <Image
                                  src={product.image}
                                  alt={product.name}
                                  fill
                                  className="object-cover"
                                  sizes="48px"
                                  unoptimized={false}
                                  onError={(e) => {
                                    console.error("Error loading product image:", product.image, e);
                                  }}
                                />
                              </div>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <span className="font-medium text-slate-800 text-sm">
                              {product.name}
                            </span>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span
                            className="font-semibold text-sm"
                            style={{ color: selectedMembership?.color || "#166099" }}
                          >
                            {formatCOP(product.basePrice)} {t("tabs.quotation.units.month")}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-600">{t("tabs.quotation.noProductsSelected")}</p>
              )}
            </div>

            {/* Resumen de Servicios */}
            <div className="bg-white rounded-xl p-4 shadow-lg border border-slate-200">
              <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
                <Wrench
                  className="w-5 h-5 mr-2"
                  style={{ color: selectedMembership?.color || "#166099" }}
                />
                {t("tabs.quotation.selectedServicesCount", { count: selectedServices.length })}
              </h4>
              {selectedServices && selectedServices.length > 0 ? (
                <div className="space-y-2">
                  {selectedServices.map((service, index) => {
                    // Validar que el servicio sea válido
                    if (!service || !service.name || typeof service.price !== "number") {
                      return null;
                    }

                    const serviceTotal = (service.price || 0) * (service.quantity || 1);

                    // Obtener la unidad de medida según el tipo de precio
                    const getServiceUnit = (pricingType: string) => {
                      switch (pricingType) {
                        case "PER_HOUR":
                          return t("tabs.quotation.units.hour");
                        case "PER_MONTH":
                          return t("tabs.quotation.units.month");
                        case "PER_MODULE":
                          return t("tabs.quotation.units.module");
                        case "FIXED":
                        default:
                          return t("tabs.quotation.units.unit");
                      }
                    };

                    // Función helper para obtener la imagen del servicio basada en el nombre
                    const getServiceImageByName = (serviceName: string): string | null => {
                      const nameLower = serviceName.toLowerCase();

                      // Servicios de soporte
                      if (nameLower.includes("consulta de soporte"))
                        return "/optimized/soportes1_sm.webp";
                      if (nameLower.includes("soporte continuo"))
                        return "/optimized/soportes2_sm.webp";
                      if (nameLower.includes("montaje tipo 1"))
                        return "/optimized/soportes3_sm.webp";
                      if (nameLower.includes("montaje tipo 2"))
                        return "/optimized/soportes4_sm.webp";
                      if (nameLower.includes("montaje tipo 3"))
                        return "/optimized/soportes2_sm.webp";

                      // Servicios profesionales
                      if (
                        nameLower.includes("asesoría empresarial") &&
                        nameLower.includes("diagnóstico")
                      )
                        return "/optimized/profesionales1_sm.webp";
                      if (
                        nameLower.includes("asesoría contable") ||
                        nameLower.includes("tributaria") ||
                        nameLower.includes("jurídica")
                      )
                        return "/optimized/profesionales4_sm.webp";
                      if (
                        nameLower.includes("análisis") &&
                        nameLower.includes("configuración") &&
                        nameLower.includes("estructuración")
                      )
                        return "/optimized/profesionales2_sm.webp";
                      if (
                        nameLower.includes("marketing") ||
                        nameLower.includes("medios") ||
                        nameLower.includes("estrategias")
                      )
                        return "/optimized/profesionales3_sm.webp";
                      if (
                        nameLower.includes("servicios técnicos") ||
                        nameLower.includes("técnicos")
                      )
                        return "/optimized/profesionales4_sm.webp";

                      // Servicios de capacitación
                      if (nameLower.includes("sistema contable"))
                        return "/optimized/entrenamiento1_sm.webp";
                      if (nameLower.includes("sistemas pos"))
                        return "/optimized/entrenamiento2_sm.webp";
                      if (nameLower.includes("sistema adm"))
                        return "/optimized/entrenamiento1_sm.webp";
                      if (
                        nameLower.includes("análisis contable") ||
                        nameLower.includes("financiero gerencial")
                      )
                        return "/optimized/entrenamiento2_sm.webp";
                      if (
                        nameLower.includes("pmp") &&
                        nameLower.includes("gerencia") &&
                        !nameLower.includes("ágil")
                      )
                        return "/optimized/entrenamiento3_sm.webp";
                      if (
                        nameLower.includes("pmp") &&
                        (nameLower.includes("ágil") ||
                          nameLower.includes("scrum") ||
                          nameLower.includes("product owner"))
                      )
                        return "/optimized/entrenamiento4_sm.webp";

                      return null;
                    };

                    // Obtener la imagen según el nombre del servicio
                    const serviceImage = getServiceImageByName(service.name);

                    return (
                      <div
                        key={service.id || index}
                        className="flex justify-between items-center p-2 bg-slate-50 rounded-lg gap-3"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {/* Imagen del servicio (soporte, profesionales y capacitación) */}
                          {serviceImage && (
                            <div className="flex-shrink-0">
                              <div className="relative w-12 h-12 rounded-lg overflow-hidden shadow-md bg-slate-100">
                                <Image
                                  src={serviceImage}
                                  alt={service.name}
                                  fill
                                  className="object-cover"
                                  sizes="48px"
                                  unoptimized={false}
                                  onError={(e) => {
                                    console.error("Error loading image:", serviceImage, e);
                                  }}
                                />
                              </div>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <span className="font-medium text-slate-800 text-sm">
                              {service.name}
                            </span>
                            {service.quantity && service.quantity > 1 && (
                              <span className="text-xs text-slate-500 ml-2">
                                (Cantidad: {service.quantity})
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span
                            className="font-semibold text-sm"
                            style={{ color: selectedMembership?.color || "#166099" }}
                          >
                            {formatCOP(serviceTotal)}{" "}
                            <span className="text-xs font-normal">
                              {getServiceUnit(service.pricingType || "FIXED")}
                            </span>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-600">{t("tabs.quotation.noServicesSelected")}</p>
              )}
            </div>

            {/* Total - Estilo Tabla Excel */}
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
              <h4 className="text-xl font-bold text-slate-800 mb-4">
                {t("tabs.quotation.pricing.summaryTitle")}
              </h4>

              {/* Tabla tipo Excel con alineación perfecta */}
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                {/* Header de la tabla */}
                <div className="grid grid-cols-2 bg-slate-50 border-b border-slate-200">
                  <div className="px-4 py-3 font-semibold text-slate-700 text-sm">
                    {t("tabs.quotation.pricing.concept")}
                  </div>
                  <div className="px-4 py-3 font-semibold text-slate-700 text-sm text-right">
                    {t("tabs.quotation.pricing.value")}
                  </div>
                </div>

                {/* 1. Membresía - Solo mostrar si hay membresía */}
                {selectedMembership && (
                  <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50">
                    <div className="px-4 py-3 text-slate-700 text-sm">
                      {t("tabs.quotation.pricing.membershipWithName", {
                        name: selectedMembership?.name || t("tabs.quotation.membership"),
                        discount: selectedMembership?.discount || 0,
                      })}
                    </div>
                    <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
                      {formatCOP(pricing.membershipPrice)}
                    </div>
                  </div>
                )}

                {/* 2. Plan de Contrato (solo si existe) */}
                {selectedContractPlan && (
                  <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50">
                    <div className="px-4 py-3 text-slate-700 text-sm">
                      {t("tabs.quotation.pricing.contractPlanLabel", {
                        duration: selectedContractPlan.duration,
                        discount: pricing.contractDiscountPercent,
                      })}
                    </div>
                    <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">-</div>
                  </div>
                )}

                {/* 3. Productos */}
                {selectedProducts && selectedProducts.length > 0 && (
                  <>
                    {selectedProducts.map((product, index) => {
                      if (!product || !product.name || typeof product.basePrice !== "number") {
                        return null;
                      }

                      return (
                        <div
                          key={product.id || index}
                          className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50"
                        >
                          <div className="px-4 py-3 text-slate-600 text-sm pl-6">
                            • {t("tabs.quotation.pricing.productLabel", { name: product.name })}
                          </div>
                          <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
                            {formatCOP(product.basePrice)}
                          </div>
                        </div>
                      );
                    })}
                    <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
                      <div className="px-4 py-3 text-slate-700 text-sm font-medium">
                        {t("tabs.quotation.pricing.productsSubtotal")}
                      </div>
                      <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono font-semibold">
                        {formatCOP(pricing.subtotalProducts)}
                      </div>
                    </div>
                  </>
                )}

                {/* Servicios */}
                {selectedServices && selectedServices.length > 0 && (
                  <>
                    {selectedServices.map((service, index) => {
                      if (!service || !service.name || typeof service.price !== "number") {
                        return null;
                      }

                      const serviceTotal = (service.price || 0) * (service.quantity || 1);
                      const unitPrice = service.price || 0;
                      const quantity = service.quantity || 1;
                      const unitLabel = getServiceUnitLabel(service.pricingType);

                      // Traducir el nombre del servicio
                      const serviceKey = getServiceTranslationKey(service.id, service.name);
                      const translatedServiceName = t(`tabs.services.items.${serviceKey}.name`, {
                        defaultValue: service.name,
                      });

                      // Formatear el concepto según la cantidad
                      const conceptText =
                        quantity > 1
                          ? t("tabs.quotation.pricing.serviceLabelWithQuantity", {
                              name: translatedServiceName,
                              price: formatCOP(unitPrice),
                              unit: unitLabel,
                              quantity: quantity,
                            })
                          : t("tabs.quotation.pricing.serviceLabel", {
                              name: translatedServiceName,
                              price: formatCOP(unitPrice),
                              unit: unitLabel,
                            });

                      return (
                        <div
                          key={service.id || index}
                          className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50"
                        >
                          <div className="px-4 py-3 text-slate-600 text-sm pl-6">{conceptText}</div>
                          <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
                            {formatCOP(serviceTotal)}
                          </div>
                        </div>
                      );
                    })}
                    <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
                      <div className="px-4 py-3 text-slate-700 text-sm font-medium">
                        {t("tabs.quotation.pricing.servicesSubtotal")}
                      </div>
                      <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono font-semibold">
                        {formatCOP(pricing.subtotalServices)}
                      </div>
                    </div>
                  </>
                )}

                {/* Total Membresía, Productos y Servicios */}
                {(pricing.membershipPrice > 0 || pricing.totalProductsAndServices > 0) && (
                  <div className="grid grid-cols-2 border-b-2 border-slate-300 bg-blue-50">
                    <div className="px-4 py-3 text-slate-800 text-sm font-bold">
                      {t("tabs.quotation.pricing.totalMembershipProductsServices")}
                    </div>
                    <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono font-bold">
                      {formatCOP(
                        pricing.membershipPrice +
                          pricing.subtotalProducts +
                          pricing.subtotalServices
                      )}
                    </div>
                  </div>
                )}

                {/* Descuentos */}
                {(pricing.membershipDiscount > 0 || pricing.contractDiscount > 0) && (
                  <>
                    {pricing.membershipDiscount > 0 && (
                      <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-green-50">
                        <div className="px-4 py-3 text-slate-600 text-sm pl-6">
                          {t("tabs.quotation.pricing.membershipDiscount", {
                            percent: pricing.membershipDiscountPercent,
                          })}
                        </div>
                        <div className="px-4 py-3 text-green-600 text-sm text-right font-mono">
                          -{formatCOP(pricing.membershipDiscount)}
                        </div>
                      </div>
                    )}

                    {pricing.contractDiscount > 0 && selectedContractPlan && (
                      <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-green-50">
                        <div className="px-4 py-3 text-slate-600 text-sm pl-6">
                          {t("tabs.quotation.pricing.contractDiscount", {
                            percent: pricing.contractDiscountPercent,
                          })}
                        </div>
                        <div className="px-4 py-3 text-green-600 text-sm text-right font-mono">
                          -{formatCOP(pricing.contractDiscount)}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 border-b-2 border-slate-300 bg-green-50">
                      <div className="px-4 py-3 text-green-700 text-sm font-bold">
                        {t("tabs.quotation.pricing.totalDiscounts")}
                      </div>
                      <div className="px-4 py-3 text-green-600 text-sm text-right font-mono font-bold">
                        -{formatCOP(pricing.totalDiscounts)}
                      </div>
                    </div>
                  </>
                )}

                {/* Total Base de Impuesto */}
                <div className="grid grid-cols-2 border-b-2 border-slate-300 bg-blue-50">
                  <div className="px-4 py-3 text-slate-800 text-sm font-bold">
                    {t("tabs.quotation.pricing.baseTaxNote")}
                  </div>
                  <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono font-bold">
                    {formatCOP(pricing.totalBaseImpuesto)}
                  </div>
                </div>

                {/* IVA 19% */}
                <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50">
                  <div className="px-4 py-3 text-slate-600 text-sm">
                    {t("tabs.quotation.pricing.iva")}
                  </div>
                  <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
                    {formatCOP(pricing.ivaAmount)}
                  </div>
                </div>

                {/* Total a Pagar */}
                <div className="grid grid-cols-2 bg-gradient-to-r from-blue-100 to-indigo-100 border-t-2 border-blue-300">
                  <div className="px-4 py-4 text-slate-800 text-lg font-bold">
                    {t("tabs.quotation.pricing.total")}
                  </div>
                  <div className="px-4 py-4 text-right">
                    <span
                      className="text-lg font-bold font-mono"
                      style={{ color: selectedMembership?.color || "#166099" }}
                    >
                      {formatCOP(pricing.totalToPay)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Nota informativa */}
              <div className="mt-3 text-center">
                <p className="text-slate-600 text-xs">
                  {t("tabs.quotation.pricing.baseTaxFormula")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center pt-3 border-t border-slate-200 bg-white p-4">
        {!showEmailPhoneForm && !showQuickRegistrationModal && !temporaryQuotationCreated ? (
          <div className="flex justify-center">
            <button
              onClick={handleGenerateTemporaryQuotation}
              disabled={isMissingContractPlan}
              className={`px-8 py-3 text-lg rounded-lg font-semibold shadow-lg transition-all duration-300 flex items-center space-x-2 ${
                isMissingContractPlan
                  ? "bg-gray-400 text-gray-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:shadow-xl"
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span>{t("tabs.quotation.generateQuotation")}</span>
            </button>
          </div>
        ) : showEmailPhoneForm ? (
          <EmailPhoneForm
            onContinue={handleContinueAfterEmailPhone}
            onCancel={() => setShowEmailPhoneForm(false)}
          />
        ) : temporaryQuotationCreated && showQuickRegistrationModal ? (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-center mb-2">
              <CheckCircle className="w-5 h-5 text-blue-600 mr-2" />
              <span className="font-medium text-blue-800">
                {t("tabs.quotation.quotationGenerated")}
              </span>
            </div>
            <p className="text-blue-700 text-sm">{t("tabs.quotation.quotationGeneratedMessage")}</p>
          </div>
        ) : null}
      </div>

      {/* QuickRegistrationModal */}
      {showQuickRegistrationModal && (
        <QuickRegistrationModal
          isOpen={showQuickRegistrationModal}
          onClose={() => setShowQuickRegistrationModal(false)}
          onSuccess={handleRegistrationSuccess}
          firstName={temporaryQuotationFirstName}
          lastName={temporaryQuotationLastName}
          email={temporaryQuotationEmail}
          phone={temporaryQuotationPhone}
        />
      )}
    </div>
  );
};

export const QuotationTab = memo(QuotationTabComponent, (prevProps, nextProps) => {
  return prevProps.selectedPlan?.id === nextProps.selectedPlan?.id;
});
