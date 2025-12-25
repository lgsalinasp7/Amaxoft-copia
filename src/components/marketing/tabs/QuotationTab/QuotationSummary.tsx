/**
 * Componente de Resumen de Cotización
 * Muestra membresía, plan de contrato, productos y servicios seleccionados
 */

"use client";

import React, { memo } from "react";
import { CheckCircle, Calendar, Package, Wrench } from "lucide-react";
import { MembershipPlan, Product, ServiceItem, ContractPlan } from "@/types/membership";
import OptimizedImage from "@/components/ui/OptimizedImage";
import Image from "next/image";
import { useI18n } from "@/hooks/useI18n";

interface QuotationSummaryProps {
  selectedMembership: MembershipPlan | null;
  selectedContractPlan: ContractPlan | null;
  selectedProducts: Product[];
  selectedServices: ServiceItem[];
}

// Utilidades
const formatCOP = (value: number) => {
  try {
    return `$${value.toLocaleString("es-CO")}`;
  } catch {
    return `$${String(value)}`;
  }
};

const getColorFilter = (hexColor: string) => {
  const colorFilters: Record<string, string> = {
    "#166099":
      "brightness(0) saturate(100%) invert(27%) sepia(98%) saturate(3180%) hue-rotate(197deg) brightness(98%) contrast(93%)",
    "#cc131c":
      "brightness(0) saturate(100%) invert(15%) sepia(98%) saturate(3180%) hue-rotate(340deg) brightness(98%) contrast(93%)",
    "#3698d0":
      "brightness(0) saturate(100%) invert(52%) sepia(98%) saturate(3180%) hue-rotate(197deg) brightness(98%) contrast(93%)",
  };

  if (colorFilters[hexColor]) {
    return colorFilters[hexColor];
  }

  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let hue = 0;
  if (delta !== 0) {
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
  }
  hue = Math.round(hue * 60);
  if (hue < 0) hue += 360;

  const saturation = max === 0 ? 0 : Math.round((delta / max) * 100);
  const brightness = Math.round((max / 255) * 100);

  return `brightness(0) saturate(100%) sepia(${saturation}%) saturate(${brightness}%) hue-rotate(${hue - 60}deg) brightness(${brightness / 100}) contrast(1.2)`;
};

const getServiceImageByName = (serviceName: string): string | null => {
  const nameLower = serviceName.toLowerCase();

  if (nameLower.includes("consulta de soporte")) return "/optimized/soportes1_sm.webp";
  if (nameLower.includes("soporte continuo")) return "/optimized/soportes2_sm.webp";
  if (nameLower.includes("montaje tipo 1")) return "/optimized/soportes3_sm.webp";
  if (nameLower.includes("montaje tipo 2")) return "/optimized/soportes4_sm.webp";
  if (nameLower.includes("montaje tipo 3")) return "/optimized/soportes2_sm.webp";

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

  return null;
};

// Subcomponente: Resumen de Membresía
const MembershipSummary = memo(function MembershipSummary({
  membership,
  t,
}: {
  membership: MembershipPlan;
  t: (key: string, opts?: Record<string, unknown>) => string;
}) {
  const isPro = membership.name === "PRO" || membership.name?.includes("PRO");
  const isPlus = membership.name === "PLUS" || membership.name?.includes("PLUS");

  return (
    <div className="bg-white rounded-xl p-4 shadow-lg border border-slate-200">
      <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
        {isPro ? (
          <OptimizedImage
            src="/optimized/estrella_sm.webp"
            alt="Icono Pro"
            width={20}
            height={20}
            className="w-5 h-5 mr-2 object-contain"
          />
        ) : isPlus ? (
          <OptimizedImage
            src="/optimized/diamondPlus_sm.webp"
            alt="Icono Plus"
            width={20}
            height={20}
            className="w-5 h-5 mr-2 object-contain"
            style={{ filter: getColorFilter(membership.color || "#166099") }}
          />
        ) : (
          <CheckCircle className="w-5 h-5 mr-2 text-blue-600" />
        )}
        {t("tabs.quotation.selectedMembership")}
      </h4>
      <div className="flex justify-between items-center">
        <div>
          <p className="text-base font-semibold text-slate-800">{membership.name}</p>
          <p className="text-slate-600 text-sm">
            {formatCOP(membership.price || 0)} {t("tabs.quotation.units.year")}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold" style={{ color: membership.color || "#166099" }}>
            {formatCOP(membership.price || 0)} {t("tabs.quotation.units.year")}
          </p>
        </div>
      </div>
    </div>
  );
});

// Subcomponente: Resumen de Plan de Contrato
const ContractPlanSummary = memo(function ContractPlanSummary({
  contractPlan,
  membershipColor,
  t,
}: {
  contractPlan: ContractPlan;
  membershipColor?: string;
  t: (key: string, opts?: Record<string, unknown>) => string;
}) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-lg border border-slate-200">
      <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
        <Calendar className="w-5 h-5 mr-2" style={{ color: membershipColor || "#166099" }} />
        {t("tabs.quotation.selectedContractPlan")}
      </h4>
      <div className="flex justify-between items-center">
        <div>
          <p className="text-base font-semibold text-slate-800">{contractPlan.name}</p>
          <p className="text-slate-600 text-sm">
            {contractPlan.duration} {t("tabs.contract.months")} {t("tabs.contract.duration")}
          </p>
          {contractPlan.discount > 0 && (
            <span className="inline-block bg-green-100 text-green-600 px-2 py-0.5 rounded-full text-xs font-semibold mt-1">
              {contractPlan.discount}% {t("tabs.contract.discount")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
});

// Subcomponente: Resumen de Productos
const ProductsSummary = memo(function ProductsSummary({
  products,
  membershipColor,
  t,
}: {
  products: Product[];
  membershipColor?: string;
  t: (key: string, opts?: Record<string, unknown>) => string;
}) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-lg border border-slate-200">
      <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
        <Package className="w-5 h-5 mr-2" style={{ color: membershipColor || "#166099" }} />
        {t("tabs.quotation.selectedProductsCount", { count: products.length })}
      </h4>
      {products.length > 0 ? (
        <div className="space-y-2">
          {products.map((product, index) => {
            if (!product?.name || typeof product.basePrice !== "number") return null;

            return (
              <div
                key={product.id || index}
                className="flex justify-between items-center p-2 bg-slate-50 rounded-lg gap-3"
              >
                <div className="flex items-center gap-3 flex-1">
                  {product.image && (
                    <div className="flex-shrink-0">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden shadow-md bg-slate-100">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="48px"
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
                    style={{ color: membershipColor || "#166099" }}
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
  );
});

// Subcomponente: Resumen de Servicios
const ServicesSummary = memo(function ServicesSummary({
  services,
  membershipColor,
  t,
}: {
  services: ServiceItem[];
  membershipColor?: string;
  t: (key: string, opts?: Record<string, unknown>) => string;
}) {
  const getServiceUnit = (pricingType: string) => {
    switch (pricingType) {
      case "PER_HOUR":
        return t("tabs.quotation.units.hour");
      case "PER_MONTH":
        return t("tabs.quotation.units.month");
      case "PER_MODULE":
        return t("tabs.quotation.units.module");
      default:
        return t("tabs.quotation.units.unit");
    }
  };

  return (
    <div className="bg-white rounded-xl p-4 shadow-lg border border-slate-200">
      <h4 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
        <Wrench className="w-5 h-5 mr-2" style={{ color: membershipColor || "#166099" }} />
        {t("tabs.quotation.selectedServicesCount", { count: services.length })}
      </h4>
      {services.length > 0 ? (
        <div className="space-y-2">
          {services.map((service, index) => {
            if (!service?.name || typeof service.price !== "number") return null;

            const serviceTotal = (service.price || 0) * (service.quantity || 1);
            const serviceImage = getServiceImageByName(service.name);

            return (
              <div
                key={service.id || index}
                className="flex justify-between items-center p-2 bg-slate-50 rounded-lg gap-3"
              >
                <div className="flex items-center gap-3 flex-1">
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
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-slate-800 text-sm">{service.name}</span>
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
                    style={{ color: membershipColor || "#166099" }}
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
  );
});

// Componente Principal
function QuotationSummaryComponent({
  selectedMembership,
  selectedContractPlan,
  selectedProducts,
  selectedServices,
}: QuotationSummaryProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
      {selectedMembership && <MembershipSummary membership={selectedMembership} t={t} />}

      {selectedContractPlan && (
        <ContractPlanSummary
          contractPlan={selectedContractPlan}
          membershipColor={selectedMembership?.color}
          t={t}
        />
      )}

      <ProductsSummary
        products={selectedProducts}
        membershipColor={selectedMembership?.color}
        t={t}
      />

      <ServicesSummary
        services={selectedServices}
        membershipColor={selectedMembership?.color}
        t={t}
      />
    </div>
  );
}

export const QuotationSummary = memo(QuotationSummaryComponent);
export default QuotationSummary;
