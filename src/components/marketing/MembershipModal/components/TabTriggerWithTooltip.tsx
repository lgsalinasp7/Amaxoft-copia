import React from "react";
import { TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, Calendar, Package, FileText, Check, Wrench } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { MembershipPlan } from "@/types/membership";
import { useI18n } from "@/hooks/useI18n";

interface TabTriggerWithTooltipProps {
  tab: "membership" | "contract" | "products" | "services" | "quotation";
  selectedPlan: MembershipPlan | null;
  canAccess: boolean;
  isCompleted: boolean;
  tooltip: string | null;
  stepNumber: string;
  selectedContractPlan?: { duration: number; discount: number } | null;
  selectedProductsCount?: number;
  selectedServicesCount?: number;
}

export const TabTriggerWithTooltip: React.FC<TabTriggerWithTooltipProps> = ({
  tab,
  selectedPlan,
  canAccess,
  isCompleted,
  tooltip,
  stepNumber,
  selectedContractPlan,
  selectedProductsCount = 0,
  selectedServicesCount = 0,
}) => {
  const { t } = useI18n();

  const renderTabContent = () => {
    switch (tab) {
      case "membership":
        return (
          <>
            <span className="text-[10px] sm:text-xs text-slate-500 font-semibold">
              {stepNumber}
            </span>
            {selectedPlan?.name === "PRO" || selectedPlan?.name.includes("PRO") ? (
              <OptimizedImage
                src="/optimized/estrella_sm.webp"
                alt="Icono Pro"
                width={16}
                height={16}
                className="w-3 h-3 sm:w-4 sm:h-4 object-contain"
                style={{ filter: "brightness(0)" }}
              />
            ) : selectedPlan?.name === "PLUS" || selectedPlan?.name.includes("PLUS") ? (
              <OptimizedImage
                src="/optimized/diamondPlus_sm.webp"
                alt="Icono Plus"
                width={16}
                height={16}
                className="w-3 h-3 sm:w-4 sm:h-4 object-contain"
                style={{ filter: "brightness(0)" }}
              />
            ) : (
              <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
            )}
            <span className="text-[11px] sm:text-sm whitespace-nowrap">
              {t("modal.membership.tabs.membership")}
            </span>
            {selectedPlan && (
              <div className="flex items-center space-x-0.5 sm:space-x-1">
                <span className="text-[10px] sm:text-xs text-green-600 font-semibold">
                  {selectedPlan.discount}%
                </span>
                <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
              </div>
            )}
          </>
        );

      case "contract":
        return (
          <>
            <span className="text-[10px] sm:text-xs text-slate-500 font-semibold">
              {stepNumber}
            </span>
            <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="text-[11px] sm:text-sm whitespace-nowrap">
              {t("modal.membership.tabs.contract")}
            </span>
            {selectedContractPlan && (
              <div className="flex items-center space-x-0.5 sm:space-x-1">
                <span className="text-[10px] sm:text-xs text-green-600 font-semibold">
                  {selectedContractPlan.discount}%
                </span>
                <span className="text-[10px] sm:text-xs text-green-600">
                  {selectedContractPlan.duration}m
                </span>
                <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
              </div>
            )}
          </>
        );

      case "products":
        return (
          <>
            <span className="text-[10px] sm:text-xs text-slate-500 font-semibold">
              {stepNumber}
            </span>
            <Package className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="text-[11px] sm:text-sm whitespace-nowrap">
              {t("modal.membership.tabs.products")}
            </span>
            {selectedProductsCount > 0 && (
              <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
            )}
          </>
        );

      case "services":
        return (
          <>
            <span className="text-[10px] sm:text-xs text-slate-500 font-semibold">
              {stepNumber}
            </span>
            <Wrench className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="text-[11px] sm:text-sm whitespace-nowrap">
              {t("modal.membership.tabs.services")}
            </span>
            {selectedServicesCount > 0 && (
              <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
            )}
          </>
        );

      case "quotation":
        return (
          <>
            <span className="text-[10px] sm:text-xs text-slate-500 font-semibold">
              {stepNumber}
            </span>
            <FileText className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="text-[11px] sm:text-sm whitespace-nowrap">
              {t("modal.membership.tabs.quotation")}
            </span>
            {(selectedPlan && selectedContractPlan) ||
            (!selectedPlan && selectedServicesCount > 0) ? (
              <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
            ) : null}
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="relative group" title={isCompleted ? tooltip || "" : ""}>
      <TabsTrigger
        value={tab}
        className={`flex items-center space-x-1.5 sm:space-x-2 flex-shrink-0 min-w-fit px-2 sm:px-3 py-2 text-xs sm:text-sm ${
          !canAccess ? "opacity-50 cursor-not-allowed" : ""
        }`}
        disabled={!canAccess}
      >
        {renderTabContent()}
      </TabsTrigger>
      {isCompleted && tooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
          {tooltip}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
        </div>
      )}
    </div>
  );
};
