import React from "react";
import { motion } from "framer-motion";
import { MembershipPlan } from "@/types/membership";

interface ProgressIndicatorProps {
  progress: {
    currentStep: number;
    totalSteps: number;
    completedSteps: number;
    percentage: number;
  };
  selectedPlan: MembershipPlan | null;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ progress, selectedPlan }) => {
  return (
    <div className="mt-4 space-y-2">
      <div className="flex justify-between items-center text-xs text-slate-600">
        <span className="font-semibold">
          Paso {progress.currentStep} de {progress.totalSteps}
        </span>
        <span>{Math.round(progress.percentage)}% completado</span>
      </div>
      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress.percentage}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{
            background: selectedPlan
              ? `linear-gradient(90deg, ${selectedPlan.color}, ${selectedPlan.color}dd)`
              : "linear-gradient(90deg, #166099, #3698d0)",
          }}
        />
      </div>
    </div>
  );
};
