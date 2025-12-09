import React from "react";
import { useI18n } from "@/hooks/useI18n";
import { MembershipPlan } from "@/types/membership";

interface MembershipModalHeaderProps {
  selectedPlan: MembershipPlan | null;
  onClose: () => void;
}

export const MembershipModalHeader: React.FC<MembershipModalHeaderProps> = ({
  selectedPlan,
  onClose,
}) => {
  const { t } = useI18n();

  return (
    <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 p-6 flex justify-between items-center rounded-t-3xl flex-shrink-0">
      <div>
        <h2 className="text-3xl font-bold text-slate-800">
          {selectedPlan ? t("modal.membership.title") : t("modal.membership.titleServices")}
        </h2>
        <p className="text-slate-600 mt-1">
          {selectedPlan ? t("modal.membership.subtitle") : t("modal.membership.subtitleServices")}
        </p>
      </div>
      <button
        onClick={onClose}
        className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors duration-200 flex items-center space-x-2"
      >
        <span>{t("common.buttons.close")}</span>
      </button>
    </div>
  );
};
