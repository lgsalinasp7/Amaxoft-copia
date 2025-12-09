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
  const { t } = useI18n();
  const isSelected = selectedCount > 0;

  // Función helper para obtener la clave de traducción basada en el nombre o ID de la categoría
  const getCategoryTranslationKey = (category: ServiceCategory): string => {
    const nameLower = category.name.toLowerCase();
    const idLower = category.id.toLowerCase();

    // Mapear por nombre (más robusto)
    if (nameLower.includes("soporte") || idLower.includes("soporte")) return "soporte";
    if (nameLower.includes("profesional") || idLower.includes("profesional"))
      return "profesionales";
    if (nameLower.includes("capacita") || idLower.includes("capacita")) return "capacitacion";

    // Si no coincide, intentar usar el ID directamente si es corto
    if (category.id.length < 20) return category.id;

    // Fallback: usar "soporte" como default
    return "soporte";
  };

  const categoryKey = getCategoryTranslationKey(category);

  // Debug: Verificar mapeo de categoría
  if (process.env.NODE_ENV === "development") {
    console.log(
      `[ServiceCategoryCard] Category ID: ${category.id}, Name: ${category.name}, Translation Key: ${categoryKey}`
    );
  }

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
          <h4 className="text-lg font-bold text-slate-800 mb-3 flex-shrink-0">
            {t(`tabs.services.categories.${categoryKey}.name`, { defaultValue: category.name })}
          </h4>

          {/* Descripción - Se expande solo lo necesario */}
          <div className="mb-4 flex-shrink-0">
            <p className="text-slate-600 text-sm leading-relaxed">
              {t(`tabs.services.categories.${categoryKey}.description`, {
                defaultValue: category.description,
              })}
            </p>
          </div>

          {/* Espaciador flexible - Ocupa el espacio restante */}
          <div className="flex-1 min-h-[40px]"></div>

          {/* Contador - Tamaño fijo */}
          <p className="text-xs text-slate-500 mb-3 flex-shrink-0">
            {category.items.length} {t("tabs.services.servicesAvailable")}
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
              {t("tabs.services.viewServices")}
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

  // Función helper para obtener la clave de traducción basada en el nombre o ID de la categoría
  const getCategoryTranslationKey = (category: ServiceCategory): string => {
    const nameLower = category.name.toLowerCase();
    const idLower = category.id.toLowerCase();

    // Mapear por nombre (más robusto)
    if (nameLower.includes("soporte") || idLower.includes("soporte")) return "soporte";
    if (nameLower.includes("profesional") || idLower.includes("profesional"))
      return "profesionales";
    if (nameLower.includes("capacita") || idLower.includes("capacita")) return "capacitacion";

    // Si no coincide, intentar usar el ID directamente si es corto
    if (category.id.length < 20) return category.id;

    // Fallback: usar "soporte" como default
    return "soporte";
  };

  const categoryKey = getCategoryTranslationKey(category);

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
              <h3 className="text-xl font-bold text-slate-800">
                {t(`tabs.services.categories.${categoryKey}.name`, { defaultValue: category.name })}
              </h3>
              <p className="text-slate-600 text-xs mt-1">
                {t(`tabs.services.categories.${categoryKey}.description`, {
                  defaultValue: category.description,
                })}
              </p>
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
        {(categoryKey === "profesionales" ||
          category.id.toLowerCase().includes("profesional") ||
          category.name.toLowerCase().includes("profesional")) && (
          <div className="bg-blue-50 border-b border-blue-200 p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-blue-900 font-medium mb-1">
                  {t("tabs.services.modal.customServicesAvailable")}
                </p>
                <p className="text-xs text-blue-700 leading-relaxed">
                  {t("tabs.services.modal.customServicesDescription")}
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

              // Función helper para obtener la imagen del servicio basada en el nombre
              const getServiceImage = (serviceName: string, categoryKey: string): string | null => {
                const nameLower = serviceName.toLowerCase();

                // Mapeo de imágenes para servicios de soporte
                if (categoryKey === "soporte") {
                  if (nameLower.includes("consulta de soporte"))
                    return "/optimized/soportes1_sm.webp";
                  if (nameLower.includes("soporte continuo")) return "/optimized/soportes2_sm.webp";
                  if (nameLower.includes("montaje tipo 1")) return "/optimized/soportes3_sm.webp";
                  if (nameLower.includes("montaje tipo 2")) return "/optimized/soportes4_sm.webp";
                  if (nameLower.includes("montaje tipo 3")) return "/optimized/soportes2_sm.webp";
                }

                // Mapeo de imágenes para servicios profesionales
                if (categoryKey === "profesionales") {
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
                  if (nameLower.includes("servicios técnicos") || nameLower.includes("técnicos"))
                    return "/optimized/profesionales4_sm.webp";
                }

                // Mapeo de imágenes para servicios de capacitación
                if (categoryKey === "capacitacion") {
                  if (nameLower.includes("sistema contable"))
                    return "/optimized/entrenamiento1_sm.webp";
                  if (nameLower.includes("sistemas pos"))
                    return "/optimized/entrenamiento2_sm.webp";
                  if (nameLower.includes("sistema adm")) return "/optimized/entrenamiento1_sm.webp";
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
                }

                return null;
              };

              // Obtener la imagen según el nombre del servicio y la categoría
              const serviceImage = getServiceImage(service.name, categoryKey);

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
                            <h5 className="font-bold text-slate-800 text-sm">
                              {(() => {
                                const serviceKey = getServiceTranslationKey(
                                  service.id,
                                  service.name
                                );
                                return t(`tabs.services.items.${serviceKey}.name`, {
                                  defaultValue: service.name,
                                });
                              })()}
                            </h5>
                            {service.price === 0 && (
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">
                                {t("tabs.services.requiresQuote")}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-xs mb-1.5 ${service.price === 0 ? "text-slate-700" : "text-slate-600"} ${service.id === "prof-003" || service.id.toLowerCase().includes("prof-003") ? "" : "line-clamp-2"}`}
                          >
                            {(() => {
                              const serviceKey = getServiceTranslationKey(service.id, service.name);
                              return t(`tabs.services.items.${serviceKey}.description`, {
                                defaultValue: service.description,
                              });
                            })()}
                          </p>
                          {(service.id === "prof-003" ||
                            service.id.toLowerCase().includes("prof-003")) && (
                            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                              <p className="text-xs text-blue-800 font-medium mb-1">
                                {t("tabs.services.modal.customServiceLabel")}
                              </p>
                              <ul className="text-xs text-blue-700 space-y-0.5 ml-3 list-disc">
                                <li>{t("tabs.services.modal.customServiceItems.0")}</li>
                                <li>{t("tabs.services.modal.customServiceItems.1")}</li>
                                <li>{t("tabs.services.modal.customServiceItems.2")}</li>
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
              <h3 className="text-xl font-bold text-slate-800 mb-1">
                {t("tabs.services.selectTitle")}
              </h3>
              <p className="text-slate-600 text-sm max-w-2xl mx-auto">
                {t("tabs.services.selectSubtitle")}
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
                        {t("tabs.services.customSolution.title")}
                      </h4>
                      <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                        {t("tabs.services.customSolution.description")}
                      </p>
                      <p className="text-sm text-slate-600 mb-3">
                        {t("tabs.services.customSolution.moreInfo")}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-blue-700 font-semibold">
                        <Briefcase className="w-4 h-4" />
                        <span>{t("tabs.services.customSolution.clickCard")}</span>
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
                <span className="ml-3 text-slate-600">{t("tabs.services.loading")}</span>
              </div>
            )}

            {/* Error state */}
            {servicesError && (
              <div className="text-center py-12 text-red-600">
                <p>
                  {t("tabs.services.loadError")} {servicesError}
                </p>
              </div>
            )}

            {/* Grid de categorías de servicios */}
            {!loadingServices && !servicesError && (
              <div className="grid md:grid-cols-3 gap-8 sm:gap-10 md:gap-6 max-w-6xl mx-auto items-stretch">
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
                      {selectedServices.length}{" "}
                      {selectedServices.length === 1
                        ? t("tabs.services.servicesSelected")
                        : t("tabs.services.servicesSelectedPlural")}
                    </h4>
                  </div>
                  <p className="text-sm text-green-700">{t("tabs.services.clickToModify")}</p>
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
