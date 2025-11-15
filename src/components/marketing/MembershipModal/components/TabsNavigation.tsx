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
    <div className="px-6 py-4 border-b border-slate-200 flex-shrink-0">
      <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
        <TabsList
          className={`grid w-full ${selectedPlan ? "grid-cols-5" : "grid-cols-2"} bg-slate-100`}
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
      </Tabs>
      <ProgressIndicator progress={progress} selectedPlan={selectedPlan} />
    </div>
  );
};
