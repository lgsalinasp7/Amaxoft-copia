"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle, Calendar, Package, Wrench } from "lucide-react";
import { MembershipPlan, Product, ServiceItem } from "@/types/membership";
import OptimizedImage from "@/components/ui/OptimizedImage";
import Image from "next/image";
import WarningCard from "@/components/ui/WarningCard";
// RegistrationForm integrado directamente
import { useQuotationStore } from "@/stores/quotation-store";
import { useAuthStore } from "@/stores/auth-store";
import {
  RegisterCredentials,
  UserType,
  DocumentType,
  TaxRegime,
  CompanyTaxRegime,
} from "@/types/auth";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface QuotationTabProps {
  selectedPlan: MembershipPlan | null;
  onClose?: () => void;
}

export const QuotationTab: React.FC<QuotationTabProps> = ({ selectedPlan, onClose }) => {
  const router = useRouter();
  const { setUser, checkAuth, user } = useAuthStore();
  const [showWarningCard, setShowWarningCard] = useState(false);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

  // Estado del formulario de registro
  const [userType, setUserType] = useState<UserType>(UserType.NATURAL);
  const [formData, setFormData] = useState<Partial<RegisterCredentials>>({
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
    city: "",
    department: "",
    // Natural
    fullName: "",
    documentType: DocumentType.CEDULA_CIUDADANIA,
    documentNumber: "",
    taxRegime: TaxRegime.SIMPLIFICADO,
    rutNumber: "",
    // Juridica
    companyName: "",
    nit: "",
    companyTaxRegime: CompanyTaxRegime.NO_RESPONSABLE_IVA,
    legalRepresentativeName: "",
    legalRepresentativeDocument: "",
    // Consentimientos legales (Ley 1581/2012)
    acceptDataPolicy: false,
    acceptTerms: false,
    acceptMarketing: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { register, isLoading } = useAuthStore();

  // Funciones del formulario
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar aceptación de políticas (Ley 1581/2012)
    if (!formData.acceptDataPolicy) {
      toast.error("Políticas requeridas", {
        description: "Debes aceptar la Política de Tratamiento de Datos Personales para continuar",
      });
      return;
    }

    if (!formData.acceptTerms) {
      toast.error("Términos requeridos", {
        description: "Debes aceptar los Términos y Condiciones para continuar",
      });
      return;
    }

    // Validaciones básicas
    if (!formData.email || !formData.password || !formData.confirmPassword) {
      toast.error("Campos incompletos", {
        description: "Por favor completa todos los campos obligatorios",
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Error en contraseñas", {
        description: "Las contraseñas no coinciden",
      });
      return;
    }

    if (formData.password.length < 8) {
      toast.error("Contraseña insegura", {
        description: "La contraseña debe tener al menos 8 caracteres",
      });
      return;
    }

    // Validar campos según tipo de persona
    if (userType === UserType.NATURAL) {
      if (!formData.fullName || !formData.documentNumber) {
        toast.error("Datos incompletos", {
          description: "Por favor completa nombre completo y número de documento",
        });
        return;
      }
    } else {
      if (!formData.companyName || !formData.nit || !formData.legalRepresentativeName) {
        toast.error("Datos de empresa incompletos", {
          description: "Por favor completa los datos de la empresa",
        });
        return;
      }
    }

    const credentials: RegisterCredentials = {
      ...(formData as RegisterCredentials),
      userType,
    };

    // Mostrar toast de loading
    const loadingToast = toast.loading("Creando tu cuenta y generando cotización...", {
      description: "Por favor espera un momento",
    });

    const result = await register(credentials);

    // Dismiss loading toast
    toast.dismiss(loadingToast);

    if (result.success) {
      // Actualizar estado de autenticación - solo una vez, sin re-renderizar
      // Esperar un poco para que el servidor procese la cookie
      await new Promise((resolve) => setTimeout(resolve, 500));

      let currentUser = useAuthStore.getState().user;

      // Si no hay usuario, intentar verificar autenticación
      if (!currentUser) {
        try {
          await checkAuth();
          currentUser = useAuthStore.getState().user;
        } catch (error: any) {
          // Si es un 401, es normal - el usuario acaba de registrarse y la cookie puede no estar lista aún
          // Continuar con el flujo normalmente

          // Intentar obtener el usuario desde el resultado del registro
          // El registro exitoso debería haber devuelto el usuario
          if (result && "user" in result && result.user) {
            currentUser = result.user as any;
            setUser(currentUser);
          }
        }
      }

      // Si aún no hay usuario, mostrar error
      if (!currentUser) {
        toast.error("Error", {
          description: "No se pudo obtener la información del usuario. Por favor, inicia sesión.",
          duration: 5000,
        });
        return;
      }

      // Validar que tenemos los datos necesarios para la cotización
      // Si no hay membresía, solo requerir servicios
      if (!selectedMembership) {
        if (selectedServices.length === 0) {
          toast.error("Servicios requeridos", {
            description: "Por favor selecciona al menos un servicio",
            duration: 5000,
          });
          return;
        }
      } else {
        // Si hay membresía, requerir plan de contrato
        // Servicios son opcionales en este flujo
        if (!selectedContractPlan?.id) {
          toast.error("Datos incompletos", {
            description: "Por favor selecciona un plan de contrato",
            duration: 5000,
          });
          return;
        }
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

        // Si no hay productos ni servicios, crear un producto dummy con la membresía
        if (productsArray.length === 0) {
          productsArray = [
            {
              productId: selectedMembership.id,
              quantity: 1,
              unitPrice: selectedMembership.price || 0,
            },
          ];
        }
      }

      // Preparar datos de la cotización
      const quotationData = {
        userId: currentUser.id,
        membershipId: selectedMembership?.id || null,
        contractPlanId: selectedContractPlan?.id || null,
        products: productsArray,
        clientName: formData.fullName || formData.companyName || currentUser.name || "",
        clientEmail: currentUser.email,
        clientPhone: (formData.phone || "").replace(/^:\s*/, "").trim(), // Limpiar formato si tiene ":" al inicio
        clientCompany: formData.companyName || undefined,
      };

      try {
        // Llamar al endpoint de creación de cotización
        // El token se envía automáticamente desde cookies HttpOnly
        const quotationResponse = await fetch("/api/quotations", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // Incluir cookies automáticamente
          body: JSON.stringify(quotationData),
        });

        const quotationResult = await quotationResponse.json();

        if (!quotationResponse.ok || !quotationResult.success) {
          toast.error("Error al generar cotización", {
            description: quotationResult.error || "No se pudo generar la cotización",
            duration: 5000,
          });
          return;
        }

        // Toast de éxito
        toast.success("¡Cuenta creada y cotización generada!", {
          description: `Bienvenido a Amaxoft. Tu cotización está lista.`,
          duration: 3000,
        });

        // Cerrar el modal después de un breve delay
        setTimeout(() => {
          if (onClose) {
            onClose();
          }
          // Redirigir a la landing page o recargar para mostrar el avatar
          router.push("/");
          window.location.reload();
        }, 2000);
      } catch (error) {
        toast.error("Error al generar cotización", {
          description: "Ocurrió un error inesperado",
          duration: 5000,
        });
      }
    } else {
      // Toast de error
      toast.error("Error al crear cuenta", {
        description: result.error || "Ocurrió un error al registrarse",
        duration: 5000,
      });
    }
  };

  // Usar el store directamente para manejar el estado
  const {
    selectedMembership,
    selectedContractPlan,
    selectedProducts,
    selectedServices,
    saveCurrentMembershipData,
    loadMembershipData,
    setSelectedMembership,
    setSelectedContractPlan,
    setSelectedProducts,
  } = useQuotationStore();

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

  // Guardar datos automáticamente cuando cambien
  useEffect(() => {
    if (selectedMembership?.id && (selectedContractPlan || selectedProducts.length > 0)) {
      saveCurrentMembershipData();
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
  const calculatePricing = () => {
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

    // 4. Descuentos aplicados a Productos y Servicios
    const membershipDiscount = totalProductsAndServices * (membershipDiscountPercent / 100);
    const contractDiscount = selectedContractPlan
      ? totalProductsAndServices * (contractDiscountPercent / 100)
      : 0;
    const totalDiscounts = membershipDiscount + contractDiscount;

    // 5. Total Base de Impuesto = Membresía + (Productos + Servicios) - Descuentos
    const totalBaseImpuesto = membershipPrice + totalProductsAndServices - totalDiscounts;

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
  };

  const pricing = calculatePricing();

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Tu Cotización Personalizada</h3>
            <p className="text-slate-600 text-base max-w-2xl mx-auto">
              Revisa los detalles de tu selección y genera tu cotización.
            </p>
          </div>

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
                  Membresía Seleccionada
                </h4>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-base font-semibold text-slate-800">
                      {selectedMembership?.name || "Membresía"}
                    </p>
                    <p className="text-slate-600 text-sm">
                      {formatCOP(selectedMembership?.price || 0)} COP/año
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className="text-xl font-bold"
                      style={{ color: selectedMembership?.color || "#166099" }}
                    >
                      {formatCOP(selectedMembership?.price || 0)} COP/año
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
                  Plan de Contrato Seleccionado
                </h4>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-base font-semibold text-slate-800">
                      {selectedContractPlan.name}
                    </p>
                    <p className="text-slate-600 text-sm">
                      {selectedContractPlan.duration} meses de duración
                    </p>
                    {selectedContractPlan.discount > 0 && (
                      <span className="inline-block bg-green-100 text-green-600 px-2 py-0.5 rounded-full text-xs font-semibold mt-1">
                        {selectedContractPlan.discount}% Descuento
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
                Productos Seleccionados ({selectedProducts.length})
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
                            <span className="font-medium text-slate-800 text-sm">{product.name}</span>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span
                            className="font-semibold text-sm"
                            style={{ color: selectedMembership?.color || "#166099" }}
                          >
                            {formatCOP(product.basePrice)} COP/mes
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-600">No hay productos seleccionados</p>
              )}
            </div>

            {/* Resumen de Servicios */}
            <div className="bg-white rounded-xl p-4 shadow-lg border border-slate-200">
              <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
                <Wrench
                  className="w-5 h-5 mr-2"
                  style={{ color: selectedMembership?.color || "#166099" }}
                />
                Servicios Seleccionados ({selectedServices.length})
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

                    // Mapeo de imágenes para servicios de soporte (usando sm para imágenes pequeñas en lista)
                    const soporteImages: { [key: string]: string } = {
                      "soporte-001": "/optimized/soportes1_sm.webp", // Consulta de Soporte
                      "soporte-002": "/optimized/soportes2_sm.webp", // Soporte Continuo
                      "soporte-003": "/optimized/soportes3_sm.webp", // Montaje Tipo 1
                      "soporte-004": "/optimized/soportes4_sm.webp", // Montaje Tipo 2
                      "soporte-005": "/optimized/soportes2_sm.webp", // Montaje Tipo 3
                    };

                    // Mapeo de imágenes para servicios profesionales (usando sm para imágenes pequeñas en lista)
                    const profesionalesImages: { [key: string]: string } = {
                      "prof-001": "/optimized/profesionales1_sm.webp", // Asesoría Empresarial para Diagnóstico
                      "prof-002": "/optimized/profesionales4_sm.webp", // Asesoría Contable/Tributaria/Jurídica
                      "prof-003": "/optimized/profesionales2_sm.webp", // Análisis, Configuración y Estructuración de Proyectos
                      "prof-004": "/optimized/profesionales3_sm.webp", // Servicios Profesionales de Marketing - Medios y Estrategias
                      "prof-005": "/optimized/profesionales4_sm.webp", // Servicios Técnicos
                    };

                    // Mapeo de imágenes para servicios de capacitación (usando sm para imágenes pequeñas en lista)
                    const capacitacionImages: { [key: string]: string } = {
                      "cap-001": "/optimized/entrenamiento1_sm.webp", // Sistema Contable AMAXOFT
                      "cap-002": "/optimized/entrenamiento2_sm.webp", // Sistemas POS AMAXOFT
                      "cap-003": "/optimized/entrenamiento1_sm.webp", // Sistema ADM AMAXOFT
                      "cap-004": "/optimized/entrenamiento2_sm.webp", // Análisis Contable - Financiero Gerencial
                      "cap-005": "/optimized/entrenamiento3_sm.webp", // PMP - Gerencia, Dirección y Administración de Proyectos
                      "cap-006": "/optimized/entrenamiento4_sm.webp", // PMP ÁGIL - Product Owner, Scrum, Developed Team
                    };

                    // Obtener la imagen según el ID del servicio
                    const serviceImage =
                      soporteImages[service.id || ""] ||
                      profesionalesImages[service.id || ""] ||
                      capacitacionImages[service.id || ""] ||
                      null;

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
                <p className="text-slate-600">No hay servicios seleccionados</p>
              )}
            </div>

            {/* Total - Estilo Tabla Excel */}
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
                {selectedMembership && (
                  <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50">
                    <div className="px-4 py-3 text-slate-700 text-sm">
                      Membresía {selectedMembership?.name || "Membresía"} COP/año (desc.{" "}
                      {selectedMembership?.discount || 0}%)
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
                      Plan: {selectedContractPlan.duration} meses (Desc.{" "}
                      {pricing.contractDiscountPercent}%)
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
                          <div className="px-4 py-3 text-slate-600 text-sm pl-6 flex items-center gap-3">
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
                            <span>• Producto: {product.name} COP/mes</span>
                          </div>
                          <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
                            {formatCOP(product.basePrice)}
                          </div>
                        </div>
                      );
                    })}
                    <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
                      <div className="px-4 py-3 text-slate-700 text-sm font-medium">
                        Subtotal Productos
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

                      // Formatear el concepto según la cantidad
                      const conceptText =
                        quantity > 1
                          ? `${service.name} ${formatCOP(unitPrice)} ${unitLabel} x${quantity}`
                          : `${service.name} ${formatCOP(unitPrice)} ${unitLabel}`;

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
                        Subtotal Servicios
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
                      Total Membresía, Productos y Servicios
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
                          Descuento Membresía ({pricing.membershipDiscountPercent}%)
                        </div>
                        <div className="px-4 py-3 text-green-600 text-sm text-right font-mono">
                          -{formatCOP(pricing.membershipDiscount)}
                        </div>
                      </div>
                    )}

                    {pricing.contractDiscount > 0 && selectedContractPlan && (
                      <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-green-50">
                        <div className="px-4 py-3 text-slate-600 text-sm pl-6">
                          Descuento Plan ({pricing.contractDiscountPercent}%)
                        </div>
                        <div className="px-4 py-3 text-green-600 text-sm text-right font-mono">
                          -{formatCOP(pricing.contractDiscount)}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 border-b-2 border-slate-300 bg-green-50">
                      <div className="px-4 py-3 text-green-700 text-sm font-bold">
                        Total Descuentos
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
                    Total Base de Impuesto (Membresía, productos, servicios)
                  </div>
                  <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono font-bold">
                    {formatCOP(pricing.totalBaseImpuesto)}
                  </div>
                </div>

                {/* IVA 19% */}
                <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50">
                  <div className="px-4 py-3 text-slate-600 text-sm">IVA 19%</div>
                  <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
                    {formatCOP(pricing.ivaAmount)}
                  </div>
                </div>

                {/* Total a Pagar */}
                <div className="grid grid-cols-2 bg-gradient-to-r from-blue-100 to-indigo-100 border-t-2 border-blue-300">
                  <div className="px-4 py-4 text-slate-800 text-lg font-bold">Total a Pagar</div>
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
                  * Total Base de Impuesto = Membresía + (Productos + Servicios) - Descuentos
                  <br />
                  * IVA 19% aplicado sobre Total Base de Impuesto
                  <br />* Total a Pagar = Total Base + IVA
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center pt-3 border-t border-slate-200 bg-white p-4">
        {!showWarningCard && !showRegistrationForm ? (
          <div className="flex justify-center">
            <button
              onClick={() => setShowWarningCard(true)}
              className="px-8 py-3 text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span>Generar Cotización</span>
            </button>
          </div>
        ) : showWarningCard ? (
          <WarningCard
            onContinue={() => {
              setShowWarningCard(false);
              setShowRegistrationForm(true);
            }}
            onCancel={() => setShowWarningCard(false)}
          />
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Completar Registro</h3>
                <p className="text-gray-600 text-sm mt-1">Último paso para generar tu cotización</p>
              </div>
              <button
                onClick={() => setShowRegistrationForm(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Información de la cotización */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center mb-2">
                <CheckCircle className="w-4 h-4 text-blue-600 mr-2" />
                <span className="font-medium text-blue-800">Cotización Preseleccionada</span>
              </div>
              <p className="text-blue-700 text-sm">
                {selectedMembership ? (
                  <>
                    Membresía: <strong>{selectedMembership?.name || "Membresía"}</strong>
                    {selectedProducts.length > 0 && (
                      <span> • {selectedProducts.length} productos seleccionados</span>
                    )}
                  </>
                ) : (
                  <>
                    {selectedServices.length > 0 && (
                      <span>
                        <strong>{selectedServices.length}</strong> servicio
                        {selectedServices.length > 1 ? "s" : ""} seleccionado
                        {selectedServices.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </>
                )}
              </p>
            </div>

            {/* Formulario completo de registro */}
            <form className="space-y-6">
              {/* Tipo de Persona */}
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Persona *
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    className={`p-4 rounded-lg border-2 transition-all ${
                      userType === UserType.NATURAL
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                    }`}
                    onClick={() => setUserType(UserType.NATURAL)}
                  >
                    <div className="flex items-center space-x-2">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      <span className="font-medium">Persona Natural</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`p-4 rounded-lg border-2 transition-all ${
                      userType === UserType.JURIDICA
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                    }`}
                    onClick={() => setUserType(UserType.JURIDICA)}
                  >
                    <div className="flex items-center space-x-2">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      </svg>
                      <span className="font-medium">Persona Jurídica</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Datos Comunes */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Correo electrónico *
                    </label>
                    <div className="relative">
                      <svg
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="tu@email.com"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Contraseña *</label>
                    <div className="relative">
                      <svg
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Mínimo 8 caracteres"
                        className="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Confirmar contraseña *
                    </label>
                    <div className="relative">
                      <svg
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        placeholder="Repite tu contraseña"
                        className="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Teléfono *</label>
                    <div className="relative">
                      <svg
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+57 300 123 4567"
                        className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Ciudad *</label>
                    <div className="relative">
                      <svg
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="Bogotá"
                        className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Departamento *
                    </label>
                    <div className="relative">
                      <svg
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                        placeholder="Cundinamarca"
                        className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div className="col-span-2 space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Dirección *</label>
                    <div className="relative">
                      <svg
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      </svg>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="Calle 123 #45-67"
                        className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Datos Persona Natural */}
              {userType === UserType.NATURAL && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                    Datos Persona Natural
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-2 space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Nombre completo *
                      </label>
                      <div className="relative">
                        <svg
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          placeholder="Juan Pérez González"
                          className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Tipo de documento *
                      </label>
                      <select
                        name="documentType"
                        value={formData.documentType}
                        onChange={handleInputChange}
                        className="w-full py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="CEDULA_CIUDADANIA">Cédula de Ciudadanía</option>
                        <option value="CEDULA_EXTRANJERIA">Cédula de Extranjería</option>
                        <option value="PASAPORTE">Pasaporte</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Número de documento *
                      </label>
                      <div className="relative">
                        <svg
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <input
                          type="text"
                          name="documentNumber"
                          value={formData.documentNumber}
                          onChange={handleInputChange}
                          placeholder="1234567890"
                          className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Régimen tributario
                      </label>
                      <select
                        name="taxRegime"
                        value={formData.taxRegime}
                        onChange={handleInputChange}
                        className="w-full py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="SIMPLIFICADO">Simplificado</option>
                        <option value="COMUN">Común</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Número RUT (opcional)
                      </label>
                      <div className="relative">
                        <svg
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <input
                          type="text"
                          name="rutNumber"
                          value={formData.rutNumber}
                          onChange={handleInputChange}
                          placeholder="123456789-0"
                          className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Datos Persona Jurídica */}
              {userType === UserType.JURIDICA && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                    Datos Persona Jurídica
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-2 space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Razón social *
                      </label>
                      <div className="relative">
                        <svg
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                          />
                        </svg>
                        <input
                          type="text"
                          name="companyName"
                          value={formData.companyName}
                          onChange={handleInputChange}
                          placeholder="Empresa S.A.S."
                          className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">NIT *</label>
                      <div className="relative">
                        <svg
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <input
                          type="text"
                          name="nit"
                          value={formData.nit}
                          onChange={handleInputChange}
                          placeholder="900123456-7"
                          className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Régimen tributario *
                      </label>
                      <select
                        name="companyTaxRegime"
                        value={formData.companyTaxRegime}
                        onChange={handleInputChange}
                        className="w-full py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="RESPONSABLE_IVA">Responsable de IVA</option>
                        <option value="NO_RESPONSABLE_IVA">No Responsable de IVA</option>
                        <option value="GRAN_CONTRIBUYENTE">Gran Contribuyente</option>
                      </select>
                    </div>

                    <div className="col-span-2 space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Nombre del representante legal *
                      </label>
                      <div className="relative">
                        <svg
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                        <input
                          type="text"
                          name="legalRepresentativeName"
                          value={formData.legalRepresentativeName}
                          onChange={handleInputChange}
                          placeholder="María González"
                          className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>

                    <div className="col-span-2 space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Cédula del representante legal *
                      </label>
                      <div className="relative">
                        <svg
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <input
                          type="text"
                          name="legalRepresentativeDocument"
                          value={formData.legalRepresentativeDocument}
                          onChange={handleInputChange}
                          placeholder="1234567890"
                          className="w-full pl-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Consentimientos Legales */}
              <div className="space-y-4 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <svg
                    className="h-4 w-4 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                  Consentimientos y Políticas
                </h4>

                <div className="space-y-3">
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="acceptDataPolicy"
                      checked={formData.acceptDataPolicy}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, acceptDataPolicy: e.target.checked }))
                      }
                      className="mt-1 mr-3"
                    />
                    <label
                      htmlFor="acceptDataPolicy"
                      className="text-sm text-gray-700 leading-relaxed"
                    >
                      He leído y acepto la{" "}
                      <a
                        href="/politica-datos-personales"
                        target="_blank"
                        className="text-blue-600 hover:text-blue-700 underline font-medium"
                      >
                        Política de Tratamiento de Datos Personales
                      </a>{" "}
                      y autorizo a Amaxoft a recolectar, almacenar, usar, circular y tratar mis
                      datos personales conforme a la Ley 1581 de 2012 de Colombia. *
                    </label>
                  </div>

                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="acceptTerms"
                      checked={formData.acceptTerms}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, acceptTerms: e.target.checked }))
                      }
                      className="mt-1 mr-3"
                    />
                    <label htmlFor="acceptTerms" className="text-sm text-gray-700 leading-relaxed">
                      He leído y acepto los{" "}
                      <a
                        href="/terminos-condiciones"
                        target="_blank"
                        className="text-blue-600 hover:text-blue-700 underline font-medium"
                      >
                        Términos y Condiciones
                      </a>{" "}
                      de uso de la plataforma. *
                    </label>
                  </div>

                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="acceptMarketing"
                      checked={formData.acceptMarketing}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, acceptMarketing: e.target.checked }))
                      }
                      className="mt-1 mr-3"
                    />
                    <label
                      htmlFor="acceptMarketing"
                      className="text-sm text-gray-600 leading-relaxed"
                    >
                      Deseo recibir comunicaciones comerciales, promociones y novedades de Amaxoft
                      (Opcional)
                    </label>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <svg
                      className="h-4 w-4 text-blue-600 mt-0.5 mr-2 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                    <div className="text-xs text-gray-600 leading-relaxed">
                      <strong>Protección de datos:</strong> Tus datos personales serán tratados
                      conforme a la Ley 1581 de 2012. Tienes derecho a conocer, actualizar,
                      rectificar y suprimir tu información. Para ejercer estos derechos, contáctanos
                      en{" "}
                      <a
                        href="mailto:datospersonales@amaxoft.com"
                        className="text-blue-600 hover:text-blue-700 underline font-medium"
                      >
                        datospersonales@amaxoft.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Botones */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  Completar Registro y Generar Cotización
                </button>

                <button
                  type="button"
                  onClick={() => setShowRegistrationForm(false)}
                  className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-all duration-300 border border-gray-300"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
