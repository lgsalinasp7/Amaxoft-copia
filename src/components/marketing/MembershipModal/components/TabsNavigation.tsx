import React from "react";
import { Tabs, TabsList } from "@/components/ui/tabs";
import { TabTriggerWithTooltip } from "./TabTriggerWithTooltip";
import { ProgressIndicator } from "./ProgressIndicator";
import { MembershipPlan } from "@/types/membership";
import { useTabProgress } from "../hooks/useTabProgress";
import { useTabState } from "../hooks/useTabState";
import { useTabNavigation } from "../hooks/useTabNavigation";
import { useQuotationStore } from "@/stores/quotation-store";

interface TabsNavigationProps {
  selectedPlan: MembershipPlan | null;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const TabsNavigation: React.FC<TabsNavigationProps> = ({
  selectedPlan,
  activeTab,
  onTabChange,
}) => {
  const { selectedContractPlan, selectedProducts, selectedServices } = useQuotationStore();

  const { canAccessTab } = useTabNavigation(selectedPlan);
  const progress = useTabProgress(selectedPlan);
  const { getTabTooltip, isTabCompleted } = useTabState(selectedPlan);

  return (
    <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex-shrink-0">
      <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
        {/* Scroll horizontal en mobile/tablet, grid en desktop */}
        <div className="overflow-x-auto -mx-4 sm:-mx-6 px-4 sm:px-6 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
          <TabsList
            className={`inline-flex w-auto min-w-full md:grid md:w-full ${
              selectedPlan ? "md:grid-cols-5" : "md:grid-cols-2"
            } bg-slate-100 gap-2 md:gap-0`}
          >
            {selectedPlan && (
              <TabTriggerWithTooltip
                tab="membership"
                selectedPlan={selectedPlan}
                canAccess={canAccessTab("membership")}
                isCompleted={isTabCompleted("membership")}
                tooltip={getTabTooltip("membership")}
                stepNumber="1."
              />
            )}
            {selectedPlan && (
              <TabTriggerWithTooltip
                tab="contract"
                selectedPlan={selectedPlan}
                canAccess={canAccessTab("contract")}
                isCompleted={isTabCompleted("contract")}
                tooltip={getTabTooltip("contract")}
                stepNumber="2."
                selectedContractPlan={selectedContractPlan}
              />
            )}
            {selectedPlan && (
              <TabTriggerWithTooltip
                tab="products"
                selectedPlan={selectedPlan}
                canAccess={canAccessTab("products")}
                isCompleted={isTabCompleted("products")}
                tooltip={getTabTooltip("products")}
                stepNumber="3."
                selectedProductsCount={selectedProducts.length}
              />
            )}
            <TabTriggerWithTooltip
              tab="services"
              selectedPlan={selectedPlan}
              canAccess={canAccessTab("services")}
              isCompleted={isTabCompleted("services")}
              tooltip={getTabTooltip("services")}
              stepNumber={selectedPlan ? "4." : "1."}
              selectedServicesCount={selectedServices.length}
            />
            <TabTriggerWithTooltip
              tab="quotation"
              selectedPlan={selectedPlan}
              canAccess={canAccessTab("quotation")}
              isCompleted={isTabCompleted("quotation")}
              tooltip={getTabTooltip("quotation")}
              stepNumber={selectedPlan ? "5." : "2."}
              selectedContractPlan={selectedContractPlan}
              selectedServicesCount={selectedServices.length}
            />
          </TabsList>
        </div>
      </Tabs>
      <ProgressIndicator progress={progress} selectedPlan={selectedPlan} />
    </div>
  );
};
