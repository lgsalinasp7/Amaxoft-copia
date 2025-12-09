"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Headphones,
  Briefcase,
  GraduationCap,
  Plus,
  Minus,
  Info,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import { ServiceItem, ServiceCategory } from "@/types/membership";
import { useQuotationStore } from "@/stores/quotation-store";
import { formatServicePrice } from "@/constants/services";
import { useServices } from "@/hooks/useServices";
import { useI18n } from "@/hooks/useI18n";

interface ServicesTabProps {
  onContinue: () => void;
  selectedPlanColor?: string;
}

interface ServiceCategoryCardProps {
  category: ServiceCategory;
  onClick: () => void;
  selectedCount: number;
  selectedPlanColor?: string;
}

const ServiceCategoryCard: React.FC<ServiceCategoryCardProps> = ({
  category,
  onClick,
  selectedCount,
  selectedPlanColor = "#166099",
}) => {
  const isSelected = selectedCount > 0;

  // Mapeo de imágenes fallback basado en el nombre de la categoría
  const getFallbackImage = (categoryName: string): string => {
    const nameLower = categoryName.toLowerCase();
    if (nameLower.includes("soporte")) return "/optimized/soportes1_md.webp";
    if (nameLower.includes("profesional")) return "/optimized/profesionales1_md.webp";
    if (nameLower.includes("capacita")) return "/optimized/entrenamiento1_md.webp";
    return "/optimized/soportes1_md.webp"; // Default
  };

  // Usar la imagen de la BD, o el fallback si no existe
  const displayImage = category.image || getFallbackImage(category.name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="relative cursor-pointer transition-all duration-300 h-full flex"
      onClick={onClick}
    >
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 p-6 shadow-lg hover:shadow-xl transition-all duration-300 border-[3px] h-full flex flex-col ${
          isSelected ? "shadow-xl" : "border-slate-300"
        }`}
        style={
          isSelected
            ? {
                borderColor: selectedPlanColor,
                backgroundColor: `${selectedPlanColor}10`,
              }
            : ({
                "--hover-border-color": `${selectedPlanColor}B3`,
              } as React.CSSProperties)
        }
        onMouseEnter={(e) => {
          if (!isSelected) {
            e.currentTarget.style.borderColor = `${selectedPlanColor}B3`;
          }
        }}
        onMouseLeave={(e) => {
          if (!isSelected) {
            e.currentTarget.style.borderColor = "rgb(226 232 240)";
          }
        }}
      >
        {/* Badge de conteo */}
        {selectedCount > 0 && (
          <div className="absolute top-3 right-3 z-10">
            <div
              className="w-6 h-6 rounded-full text-white flex items-center justify-center text-xs font-bold shadow-lg"
              style={{ backgroundColor: selectedPlanColor }}
            >
              {selectedCount}
            </div>
          </div>
        )}

        {/* Imagen de la categoría - Tamaño fijo */}
        <div className="flex justify-center mb-4 flex-shrink-0">
          <div className="relative w-32 h-32 rounded-xl overflow-hidden shadow-lg group-hover:scale-110 transition-transform duration-300">
            <Image src={displayImage} alt={category.name} fill className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        </div>

        {/* Contenido - Ocupa el espacio restante */}
        <div className="text-center flex flex-col flex-1">
          {/* Título - Tamaño fijo */}
          <h4 className="text-lg font-bold text-slate-800 mb-3 flex-shrink-0">{category.name}</h4>

          {/* Descripción - Se expande solo lo necesario */}
          <div className="mb-4 flex-shrink-0">
            <p className="text-slate-600 text-sm leading-relaxed">{category.description}</p>
          </div>

          {/* Espaciador flexible - Ocupa el espacio restante */}
          <div className="flex-1 min-h-[40px]"></div>

          {/* Contador - Tamaño fijo */}
          <p className="text-xs text-slate-500 mb-3 flex-shrink-0">
            {category.items.length} servicios disponibles
          </p>

          {/* Botón - Siempre al final */}
          <div className="flex-shrink-0">
            <span
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-semibold"
              style={{
                backgroundColor: `${selectedPlanColor}10`,
                color: selectedPlanColor,
              }}
            >
              Ver servicios →
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

interface ServiceModalProps {
  category: ServiceCategory;
  isOpen: boolean;
  onClose: () => void;
  onAddServices: (services: ServiceItem[]) => void;
  selectedServices: ServiceItem[];
  selectedPlanColor: string;
}

const ServiceModal: React.FC<ServiceModalProps> = ({
  category,
  isOpen,
  onClose,
  onAddServices,
  selectedServices,
  selectedPlanColor,
}) => {
  const { t } = useI18n();
  // Inicializar con los servicios ya seleccionados de esta categoría
  const [localSelections, setLocalSelections] = useState<ServiceItem[]>([]);
  const [tempServices, setTempServices] = useState<ServiceItem[]>(
    category.items.map((item) => {
      const existing = selectedServices.find((s) => s.id === item.id);
      return { ...item, quantity: existing?.quantity || 1 };
    })
  );

  useEffect(() => {
    if (isOpen) {
      // Cargar servicios ya seleccionados al abrir el modal
      const categorySelections = selectedServices.filter((s) =>
        category.items.some((item) => item.id === s.id)
      );
      setLocalSelections(categorySelections);
    }
  }, [isOpen, category, selectedServices]);

  const handleToggleService = (service: ServiceItem) => {
    const isSelected = localSelections.some((s) => s.id === service.id);
    if (isSelected) {
      setLocalSelections(localSelections.filter((s) => s.id !== service.id));
    } else {
      setLocalSelections([...localSelections, service]);
    }
  };

  const handleQuantityChange = (serviceId: string, change: number) => {
    setTempServices((prev) =>
      prev.map((service) => {
        if (service.id === serviceId) {
          const newQuantity = Math.max(1, (service.quantity || 1) + change);
          return { ...service, quantity: newQuantity };
        }
        return service;
      })
    );
  };

  const handleConfirm = (e?: React.MouseEvent<HTMLButtonElement>) => {
    // Prevenir propagación de eventos
    if (e) {
      e.stopPropagation();
    }
    // Mantener las cantidades actualizadas de los servicios seleccionados
    const servicesWithQuantity = localSelections.map((service) => {
      const tempService = tempServices.find((s) => s.id === service.id);
      return { ...service, quantity: tempService?.quantity || 1 };
    });
    onAddServices(servicesWithQuantity);
    onClose();
  };

  const calculateTotal = () => {
    return localSelections.reduce((total, service) => {
      // Buscar la cantidad actualizada en tempServices
      const tempService = tempServices.find((s) => s.id === service.id);
      const quantity = tempService?.quantity || service.quantity || 1;
      const basePrice = service.price || 0;
      return total + basePrice * quantity;
    }, 0);
  };

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Solo cerrar si se hace clic directamente en el backdrop, no en el contenido
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleModalContentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Prevenir que los clics dentro del modal se propaguen al modal principal
    e.stopPropagation();
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
      onClick={handleBackdropClick}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={handleModalContentClick}
        className="bg-white rounded-3xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex-shrink-0">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-slate-800">{category.name}</h3>
              <p className="text-slate-600 text-xs mt-1">{category.description}</p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors duration-200 flex items-center space-x-2 text-sm"
            >
              <span>{t("common.buttons.close")}</span>
            </button>
          </div>
        </div>

        {/* Información adicional para Servicios Profesionales */}
        {category.id === "profesionales" && (
          <div className="bg-blue-50 border-b border-blue-200 p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-blue-900 font-medium mb-1">
                  Servicios Personalizados Disponibles
                </p>
                <p className="text-xs text-blue-700 leading-relaxed">
                  Antes de implementar cualquier solución personalizada, te recomendamos comenzar
                  con <strong>&ldquo;Asesoría Empresarial para Diagnóstico&rdquo;</strong>. Este
                  servicio permite que un especialista o ingeniero realice un análisis profundo de
                  las verdaderas necesidades de tu empresa. Una vez identificadas las necesidades,
                  podrás solicitar <strong>ajustes personalizados a aplicaciones existentes</strong>
                  , <strong>desarrollo a la medida</strong> para necesidades específicas, e{" "}
                  <strong>implementación de procesos o modelos personalizados</strong> a través del
                  servicio de &ldquo;Análisis, Configuración y Estructuración de Proyectos&rdquo;.
                  Todos estos servicios requieren cotización personalizada.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[50vh]">
          <div className="space-y-3">
            {category.items.map((service) => {
              const isSelected = localSelections.some((s) => s.id === service.id);
              const currentService = tempServices.find((s) => s.id === service.id) || service;

              // Mapeo de imágenes para servicios de soporte (usando sm para imágenes pequeñas en modal)
              const soporteImages: { [key: string]: string } = {
                "soporte-001": "/optimized/soportes1_sm.webp", // Consulta de Soporte
                "soporte-002": "/optimized/soportes2_sm.webp", // Soporte Continuo
                "soporte-003": "/optimized/soportes3_sm.webp", // Montaje Tipo 1
                "soporte-004": "/optimized/soportes4_sm.webp", // Montaje Tipo 2
                "soporte-005": "/optimized/soportes2_sm.webp", // Montaje Tipo 3
              };

              // Mapeo de imágenes para servicios profesionales (usando sm para imágenes pequeñas en modal)
              const profesionalesImages: { [key: string]: string } = {
                "prof-001": "/optimized/profesionales1_sm.webp", // Asesoría Empresarial para Diagnóstico
                "prof-002": "/optimized/profesionales4_sm.webp", // Asesoría Contable/Tributaria/Jurídica
                "prof-003": "/optimized/profesionales2_sm.webp", // Análisis, Configuración y Estructuración de Proyectos
                "prof-004": "/optimized/profesionales3_sm.webp", // Servicios Profesionales de Marketing - Medios y Estrategias
                "prof-005": "/optimized/profesionales4_sm.webp", // Servicios Técnicos
              };

              // Mapeo de imágenes para servicios de capacitación (usando sm para imágenes pequeñas en modal)
              const capacitacionImages: { [key: string]: string } = {
                "cap-001": "/optimized/entrenamiento1_sm.webp", // Sistema Contable AMAXOFT
                "cap-002": "/optimized/entrenamiento2_sm.webp", // Sistemas POS AMAXOFT
                "cap-003": "/optimized/entrenamiento1_sm.webp", // Sistema ADM AMAXOFT
                "cap-004": "/optimized/entrenamiento2_sm.webp", // Análisis Contable - Financiero Gerencial
                "cap-005": "/optimized/entrenamiento3_sm.webp", // PMP - Gerencia, Dirección y Administración de Proyectos
                "cap-006": "/optimized/entrenamiento4_sm.webp", // PMP ÁGIL - Product Owner, Scrum, Developed Team
              };

              // Obtener la imagen según la categoría
              const serviceImage =
                category.id === "soporte"
                  ? soporteImages[service.id]
                  : category.id === "profesionales"
                    ? profesionalesImages[service.id]
                    : category.id === "capacitacion"
                      ? capacitacionImages[service.id]
                      : null;

              // Debug: Verificar que la imagen se obtiene correctamente
              if (serviceImage && process.env.NODE_ENV === "development") {
                console.log(`[ServiceModal] ${service.name} (${service.id}): ${serviceImage}`);
              }

              return (
                <div
                  key={service.id}
                  className={`border rounded-xl p-3 transition-all ${
                    isSelected ? "bg-blue-50" : "border-slate-200 hover:border-slate-300"
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: selectedPlanColor,
                          backgroundColor: `${selectedPlanColor}10`,
                        }
                      : {}
                  }
                >
                  <div className="flex items-start gap-3">
                    {/* Checkbox */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleService(service);
                      }}
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all mt-0.5 flex-shrink-0 ${
                        isSelected ? "" : "border-slate-300"
                      }`}
                      style={
                        isSelected
                          ? {
                              borderColor: selectedPlanColor,
                              backgroundColor: selectedPlanColor,
                            }
                          : {}
                      }
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                    </button>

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

                    {/* Contenido */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="font-bold text-slate-800 text-sm">{service.name}</h5>
                            {service.price === 0 && (
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">
                                {t("tabs.services.requiresQuote")}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-xs mb-1.5 ${service.price === 0 ? "text-slate-700" : "text-slate-600"} ${service.id === "prof-003" ? "" : "line-clamp-2"}`}
                          >
                            {service.description}
                          </p>
                          {service.id === "prof-003" && (
                            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                              <p className="text-xs text-blue-800 font-medium mb-1">
                                💡 Servicio Personalizado:
                              </p>
                              <ul className="text-xs text-blue-700 space-y-0.5 ml-3 list-disc">
                                <li>Ajustes a aplicaciones existentes</li>
                                <li>Desarrollo a la medida</li>
                                <li>Implementación de procesos personalizados</li>
                              </ul>
                            </div>
                          )}
                          <div className="flex items-center gap-3 mt-1.5">
                            <span
                              className={`text-sm font-bold ${service.price === 0 ? "text-slate-600" : ""}`}
                              style={service.price === 0 ? {} : { color: selectedPlanColor }}
                            >
                              {formatServicePrice(service)}
                            </span>
                          </div>
                        </div>

                        {/* Contador de cantidad */}
                        {isSelected && service.pricingType === "PER_HOUR" && (
                          <div className="flex items-center gap-1 border border-slate-300 rounded-lg flex-shrink-0">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleQuantityChange(service.id, -1);
                              }}
                              className="p-1.5 hover:bg-slate-100"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2 py-1 font-semibold min-w-[2.5rem] text-center text-sm">
                              {currentService.quantity || 1}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleQuantityChange(service.id, 1);
                              }}
                              className="p-1.5 hover:bg-slate-100"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 p-4 bg-slate-50 flex-shrink-0">
          <div className="flex justify-between items-center mb-3">
            <span className="text-slate-600 text-sm">{t("common.labels.total")}:</span>
            <span className="text-xl font-bold text-slate-800">
              ${calculateTotal().toLocaleString("es-CO")} COP
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="flex-1 px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-semibold transition-colors text-sm"
            >
              {t("common.buttons.cancel")}
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 px-4 py-2.5 text-white rounded-lg font-semibold transition-colors text-sm"
              style={{ backgroundColor: selectedPlanColor }}
            >
              {t("tabs.services.addToQuote")}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export const ServicesTab: React.FC<ServicesTabProps> = ({
  onContinue,
  selectedPlanColor = "#166099",
}) => {
  const { t } = useI18n();
  const {
    selectedServices,
    setSelectedServices,
    selectedMembership,
    showCustomServiceBanner,
    preselectedCategoryId,
    setPreselectedCategoryId,
  } = useQuotationStore();
  const [openModal, setOpenModal] = useState<string | null>(null);

  // Cargar servicios desde la API
  const { serviceCategories, isLoading: loadingServices, error: servicesError } = useServices();

  // Icon mapping
  const iconMap: { [key: string]: any } = {
    Headphones,
    Briefcase,
    GraduationCap,
  };

  // Auto-abrir el modal cuando hay una categoría preseleccionada
  useEffect(() => {
    if (preselectedCategoryId && !openModal) {
      setOpenModal(preselectedCategoryId);
      // Limpiar la categoría preseleccionada después de abrir el modal
      setPreselectedCategoryId(null);
    }
  }, [preselectedCategoryId, openModal, setPreselectedCategoryId]);

  const handleCategoryClick = (categoryId: string) => {
    setOpenModal(categoryId);
    // Si se hace clic en Servicios Profesionales desde el banner, podría hacer scroll o destacar
  };

  const handleAddServices = (services: ServiceItem[]) => {
    // Remover servicios de esta categoría de la selección actual
    const category = serviceCategories.find((c) => c.id === openModal);
    if (category) {
      // Filtrar servicios que NO pertenecen a esta categoría
      const updatedServices = selectedServices.filter(
        (s) => !category.items.some((item) => item.id === s.id)
      );

      // Agregar los nuevos servicios de esta categoría
      const finalServices = [...updatedServices, ...services];
      setSelectedServices(finalServices);
    }
    setOpenModal(null);
  };

  const getSelectedCountForCategory = (categoryId: string): number => {
    const category = serviceCategories.find((c) => c.id === categoryId);
    if (!category) return 0;
    return selectedServices.filter((s) => category.items.some((item) => item.id === s.id)).length;
  };

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString("es-CO")}`;
  };

  return (
    <>
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
            <div className="text-center">
              <h3 className="text-xl font-bold text-slate-800 mb-1">Selecciona tus Servicios</h3>
              <p className="text-slate-600 text-sm max-w-2xl mx-auto">
                Elige los servicios profesionales que necesitas para tu empresa
              </p>
            </div>

            {/* Banner informativo para servicios personalizados */}
            {showCustomServiceBanner && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="max-w-6xl mx-auto mb-6"
              >
                <div className="bg-gradient-to-r from-blue-50 via-purple-50 to-blue-50 border-2 border-blue-200 rounded-xl p-5 shadow-lg">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1">
                      <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                        <Info className="w-5 h-5 text-blue-600" />
                        ¿Necesitas una solución personalizada?
                      </h4>
                      <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                        Si necesitas{" "}
                        <strong>ajustes personalizados a aplicaciones existentes</strong> o{" "}
                        <strong>desarrollo a la medida</strong> para tu empresa, te invitamos a
                        explorar <strong className="text-blue-700">Servicios Profesionales</strong>.
                      </p>
                      <p className="text-sm text-slate-600 mb-3">
                        Allí encontrarás el servicio de{" "}
                        <strong>&ldquo;Asesoría Empresarial para Diagnóstico&rdquo;</strong> que te
                        permitirá que un especialista o ingeniero realice un análisis de las
                        verdaderas necesidades de tu empresa antes de implementar cualquier solución
                        personalizada.
                      </p>
                      <div className="flex items-center gap-2 text-sm text-blue-700 font-semibold">
                        <Briefcase className="w-4 h-4" />
                        <span>
                          Haz clic en la tarjeta de &ldquo;Servicios Profesionales&rdquo; para más
                          información
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Loading state */}
            {loadingServices && (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-slate-600">Cargando servicios...</span>
              </div>
            )}

            {/* Error state */}
            {servicesError && (
              <div className="text-center py-12 text-red-600">
                <p>Error al cargar servicios: {servicesError}</p>
              </div>
            )}

            {/* Grid de categorías de servicios */}
            {!loadingServices && !servicesError && (
              <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
                {serviceCategories.map((category, index) => {
                  const selectedCount = getSelectedCountForCategory(category.id);

                  return (
                    <ServiceCategoryCard
                      key={category.id}
                      category={category}
                      onClick={() => handleCategoryClick(category.id)}
                      selectedCount={selectedCount}
                      selectedPlanColor={selectedPlanColor}
                    />
                  );
                })}
              </div>
            )}

            {/* Info sobre servicios seleccionados */}
            {selectedServices.length > 0 && (
              <div className="mt-6 max-w-6xl mx-auto">
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Check className="w-5 h-5 text-green-600" />
                    <h4 className="font-bold text-green-800">
                      {selectedServices.length} servicio{selectedServices.length > 1 ? "s" : ""}{" "}
                      seleccionado{selectedServices.length > 1 ? "s" : ""}
                    </h4>
                  </div>
                  <p className="text-sm text-green-700">
                    Haz clic en las tarjetas para agregar o modificar servicios
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="text-center pt-2 border-t border-slate-200 bg-white p-3">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // Si hay membresía, siempre permitir continuar (servicios opcionales)
              // Si no hay membresía, solo permitir si hay servicios
              if (selectedMembership || selectedServices.length > 0) {
                onContinue();
              }
            }}
            disabled={!selectedMembership && selectedServices.length === 0}
            className={`px-6 py-3 text-sm rounded-lg font-semibold text-white transition-all shadow-lg ${
              !selectedMembership && selectedServices.length === 0
                ? "opacity-50 cursor-not-allowed"
                : "hover:shadow-xl"
            }`}
            style={{
              backgroundColor:
                !selectedMembership && selectedServices.length === 0
                  ? "#9ca3af"
                  : selectedPlanColor,
            }}
          >
            {t("tabs.services.continueToQuotation")}
            {!selectedMembership &&
              selectedServices.length === 0 &&
              ` ${t("tabs.services.selectAtLeastOneMessage")}`}
            {selectedMembership &&
              selectedServices.length === 0 &&
              ` ${t("tabs.services.optionalMessage")}`}
          </button>
        </div>
      </div>

      {/* Modal para seleccionar servicios dentro de una categoría */}
      {openModal && serviceCategories.find((c) => c.id === openModal) && (
        <ServiceModal
          category={serviceCategories.find((c) => c.id === openModal)!}
          isOpen={true}
          onClose={() => setOpenModal(null)}
          onAddServices={handleAddServices}
          selectedServices={selectedServices}
          selectedPlanColor={selectedPlanColor}
        />
      )}
    </>
  );
};
