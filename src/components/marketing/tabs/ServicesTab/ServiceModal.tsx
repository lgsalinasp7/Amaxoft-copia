/**
 * Componente de Modal de Servicios
 */

"use client";

import React, { useState, useEffect, memo, useCallback } from "react";
import { motion } from "framer-motion";
import { Check, Plus, Minus, Info } from "lucide-react";
import Image from "next/image";
import { ServiceItem, ServiceCategory } from "@/types/membership";
import { formatServicePrice } from "@/constants/services";
import { useI18n } from "@/hooks/useI18n";

interface ServiceModalProps {
  category: ServiceCategory;
  isOpen: boolean;
  onClose: () => void;
  onAddServices: (services: ServiceItem[]) => void;
  selectedServices: ServiceItem[];
  selectedPlanColor: string;
}

// Funciones helper
const getCategoryTranslationKey = (category: ServiceCategory): string => {
  const nameLower = category.name.toLowerCase();
  const idLower = category.id.toLowerCase();

  if (nameLower.includes("soporte") || idLower.includes("soporte")) return "soporte";
  if (nameLower.includes("profesional") || idLower.includes("profesional")) return "profesionales";
  if (nameLower.includes("capacita") || idLower.includes("capacita")) return "capacitacion";

  if (category.id.length < 20) return category.id;
  return "soporte";
};

const getServiceTranslationKey = (serviceId: string, serviceName?: string): string => {
  const idLower = serviceId.toLowerCase();
  const nameLower = (serviceName || "").toLowerCase();

  if (idLower.startsWith("soporte-")) return idLower;
  if (idLower.startsWith("prof-")) return idLower;
  if (idLower.startsWith("cap-")) return idLower;

  if (serviceName) {
    if (nameLower.includes("consulta de soporte")) return "soporte-001";
    if (nameLower.includes("soporte continuo")) return "soporte-002";
    if (nameLower.includes("montaje tipo 1")) return "soporte-003";
    if (nameLower.includes("montaje tipo 2")) return "soporte-004";
    if (nameLower.includes("montaje tipo 3")) return "soporte-005";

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

  return serviceId;
};

const getServiceImage = (serviceName: string, categoryKey: string): string | null => {
  const nameLower = serviceName.toLowerCase();

  if (categoryKey === "soporte") {
    if (nameLower.includes("consulta de soporte")) return "/optimized/soportes1_sm.webp";
    if (nameLower.includes("soporte continuo")) return "/optimized/soportes2_sm.webp";
    if (nameLower.includes("montaje tipo 1")) return "/optimized/soportes3_sm.webp";
    if (nameLower.includes("montaje tipo 2")) return "/optimized/soportes4_sm.webp";
    if (nameLower.includes("montaje tipo 3")) return "/optimized/soportes2_sm.webp";
  }

  if (categoryKey === "profesionales") {
    if (nameLower.includes("asesoría empresarial") && nameLower.includes("diagnóstico"))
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

  if (categoryKey === "capacitacion") {
    if (nameLower.includes("sistema contable")) return "/optimized/entrenamiento1_sm.webp";
    if (nameLower.includes("sistemas pos")) return "/optimized/entrenamiento2_sm.webp";
    if (nameLower.includes("sistema adm")) return "/optimized/entrenamiento1_sm.webp";
    if (nameLower.includes("análisis contable") || nameLower.includes("financiero gerencial"))
      return "/optimized/entrenamiento2_sm.webp";
    if (nameLower.includes("pmp") && nameLower.includes("gerencia") && !nameLower.includes("ágil"))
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

function ServiceModalComponent({
  category,
  isOpen,
  onClose,
  onAddServices,
  selectedServices,
  selectedPlanColor,
}: ServiceModalProps) {
  const { t } = useI18n();
  const categoryKey = getCategoryTranslationKey(category);

  const [localSelections, setLocalSelections] = useState<ServiceItem[]>([]);
  const [tempServices, setTempServices] = useState<ServiceItem[]>(
    category.items.map((item) => {
      const existing = selectedServices.find((s) => s.id === item.id);
      return { ...item, quantity: existing?.quantity || 1 };
    })
  );

  useEffect(() => {
    if (isOpen) {
      const categorySelections = selectedServices.filter((s) =>
        category.items.some((item) => item.id === s.id)
      );
      setLocalSelections(categorySelections);
    }
  }, [isOpen, category, selectedServices]);

  const handleToggleService = useCallback((service: ServiceItem) => {
    setLocalSelections((prev) => {
      const isSelected = prev.some((s) => s.id === service.id);
      if (isSelected) {
        return prev.filter((s) => s.id !== service.id);
      }
      return [...prev, service];
    });
  }, []);

  const handleQuantityChange = useCallback((serviceId: string, change: number) => {
    setTempServices((prev) =>
      prev.map((service) => {
        if (service.id === serviceId) {
          const newQuantity = Math.max(1, (service.quantity || 1) + change);
          return { ...service, quantity: newQuantity };
        }
        return service;
      })
    );
  }, []);

  const handleConfirm = useCallback(
    (e?: React.MouseEvent<HTMLButtonElement>) => {
      if (e) e.stopPropagation();
      const servicesWithQuantity = localSelections.map((service) => {
        const tempService = tempServices.find((s) => s.id === service.id);
        return { ...service, quantity: tempService?.quantity || 1 };
      });
      onAddServices(servicesWithQuantity);
      onClose();
    },
    [localSelections, tempServices, onAddServices, onClose]
  );

  const calculateTotal = useCallback(() => {
    return localSelections.reduce((total, service) => {
      const tempService = tempServices.find((s) => s.id === service.id);
      const quantity = tempService?.quantity || service.quantity || 1;
      return total + (service.price || 0) * quantity;
    }, 0);
  }, [localSelections, tempServices]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const isProfessionalCategory =
    categoryKey === "profesionales" ||
    category.id.toLowerCase().includes("profesional") ||
    category.name.toLowerCase().includes("profesional");

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
      onClick={handleBackdropClick}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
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

        {/* Info Profesionales */}
        {isProfessionalCategory && (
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
              const serviceImage = getServiceImage(service.name, categoryKey);
              const serviceKey = getServiceTranslationKey(service.id, service.name);

              return (
                <div
                  key={service.id}
                  className={`border rounded-xl p-3 transition-all ${isSelected ? "bg-blue-50" : "border-slate-200 hover:border-slate-300"}`}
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
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all mt-0.5 flex-shrink-0 ${isSelected ? "" : "border-slate-300"}`}
                      style={
                        isSelected
                          ? { borderColor: selectedPlanColor, backgroundColor: selectedPlanColor }
                          : {}
                      }
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                    </button>

                    {/* Imagen */}
                    {serviceImage && (
                      <div className="flex-shrink-0">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden shadow-md bg-slate-100">
                          <Image
                            src={serviceImage}
                            alt={service.name}
                            fill
                            className="object-cover"
                            sizes="48px"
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
                              {t(`tabs.services.items.${serviceKey}.name`, {
                                defaultValue: service.name,
                              })}
                            </h5>
                            {service.price === 0 && (
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">
                                {t("tabs.services.requiresQuote")}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-xs mb-1.5 ${service.price === 0 ? "text-slate-700" : "text-slate-600"} ${
                              serviceKey === "prof-003" ? "" : "line-clamp-2"
                            }`}
                          >
                            {t(`tabs.services.items.${serviceKey}.description`, {
                              defaultValue: service.description,
                            })}
                          </p>
                          {serviceKey === "prof-003" && (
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

                        {/* Contador */}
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
}

export const ServiceModal = memo(ServiceModalComponent);
export default ServiceModal;
