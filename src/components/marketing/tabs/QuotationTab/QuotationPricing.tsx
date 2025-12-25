/**
 * Componente de Tabla de Precios de Cotización
 * Muestra el desglose de precios en formato tabla Excel
 */

"use client";

import React, { memo } from "react";
import { MembershipPlan, Product, ServiceItem, ContractPlan } from "@/types/membership";
import { QuotationPricing as QuotationPricingType } from "./useQuotationTab";
import { useI18n } from "@/hooks/useI18n";

interface QuotationPricingProps {
  selectedMembership: MembershipPlan | null;
  selectedContractPlan: ContractPlan | null;
  selectedProducts: Product[];
  selectedServices: ServiceItem[];
  pricing: QuotationPricingType;
}

// Utilidades
const formatCOP = (value: number) => {
  try {
    return `$${value.toLocaleString("es-CO")}`;
  } catch {
    return `$${String(value)}`;
  }
};

const getServiceUnitLabel = (pricingType?: string): string => {
  switch (pricingType) {
    case "PER_HOUR":
      return "COP/hora";
    case "PER_MONTH":
      return "COP/mes";
    case "PER_MODULE":
      return "COP/módulo";
    default:
      return "COP/Unidad";
  }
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

function QuotationPricingComponent({
  selectedMembership,
  selectedContractPlan,
  selectedProducts,
  selectedServices,
  pricing,
}: QuotationPricingProps) {
  const { t } = useI18n();

  return (
    <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
      <h4 className="text-xl font-bold text-slate-800 mb-4">
        {t("tabs.quotation.pricing.summaryTitle")}
      </h4>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-2 bg-slate-50 border-b border-slate-200">
          <div className="px-4 py-3 font-semibold text-slate-700 text-sm">
            {t("tabs.quotation.pricing.concept")}
          </div>
          <div className="px-4 py-3 font-semibold text-slate-700 text-sm text-right">
            {t("tabs.quotation.pricing.value")}
          </div>
        </div>

        {/* Membresía */}
        {selectedMembership && (
          <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50">
            <div className="px-4 py-3 text-slate-700 text-sm">
              {t("tabs.quotation.pricing.membershipWithName", {
                name: selectedMembership.name,
                discount: selectedMembership.discount || 0,
              })}
            </div>
            <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
              {formatCOP(pricing.membershipPrice)}
            </div>
          </div>
        )}

        {/* Plan de Contrato */}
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

        {/* Productos */}
        {selectedProducts.length > 0 && (
          <>
            {selectedProducts.map((product, index) => {
              if (!product?.name || typeof product.basePrice !== "number") return null;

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
        {selectedServices.length > 0 && (
          <>
            {selectedServices.map((service, index) => {
              if (!service?.name || typeof service.price !== "number") return null;

              const serviceTotal = (service.price || 0) * (service.quantity || 1);
              const unitPrice = service.price || 0;
              const quantity = service.quantity || 1;
              const unitLabel = getServiceUnitLabel(service.pricingType);

              const serviceKey = getServiceTranslationKey(service.id, service.name);
              const translatedServiceName = t(`tabs.services.items.${serviceKey}.name`, {
                defaultValue: service.name,
              });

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

        {/* Total Productos y Servicios */}
        {(pricing.membershipPrice > 0 || pricing.totalProductsAndServices > 0) && (
          <div className="grid grid-cols-2 border-b-2 border-slate-300 bg-blue-50">
            <div className="px-4 py-3 text-slate-800 text-sm font-bold">
              {t("tabs.quotation.pricing.totalMembershipProductsServices")}
            </div>
            <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono font-bold">
              {formatCOP(
                pricing.membershipPrice + pricing.subtotalProducts + pricing.subtotalServices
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

        {/* IVA */}
        <div className="grid grid-cols-2 border-b border-slate-100 hover:bg-slate-50">
          <div className="px-4 py-3 text-slate-600 text-sm">{t("tabs.quotation.pricing.iva")}</div>
          <div className="px-4 py-3 text-slate-800 text-sm text-right font-mono">
            {formatCOP(pricing.ivaAmount)}
          </div>
        </div>

        {/* Total Final */}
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

      <div className="mt-3 text-center">
        <p className="text-slate-600 text-xs">{t("tabs.quotation.pricing.baseTaxFormula")}</p>
      </div>
    </div>
  );
}

export const QuotationPricing = memo(QuotationPricingComponent);
export default QuotationPricing;
