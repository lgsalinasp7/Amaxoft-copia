"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TimelineStage } from "./timelineData";
import { useI18n } from "@/hooks/useI18n";

interface AboutUsNavigationProps {
  activeStage: number;
  timelineStages: TimelineStage[];
  isAutoPlaying: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onStageClick: (index: number) => void;
  onToggleAutoPlay: () => void;
}

export const AboutUsNavigation: React.FC<AboutUsNavigationProps> = ({
  activeStage,
  timelineStages,
  isAutoPlaying,
  onPrevious,
  onNext,
  onStageClick,
  onToggleAutoPlay,
}) => {
  const { t } = useI18n();

  return (
    <div className="relative z-10 pb-4">
      <div className="container mx-auto px-4">
        {/* Navigation Arrows */}
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={onPrevious}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200 hover:scale-110"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={onNext}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200 hover:scale-110"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Horizontal Timeline Navigation */}
        <div className="relative">
          {/* Timeline Dots - Positioned first to establish reference points */}
          <div className="flex justify-between items-center mb-3 relative pt-2">
            {/* Timeline Track Background - Positioned absolutely behind dots */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/20 rounded-full -z-10">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: timelineStages[activeStage].color }}
                initial={{ width: 0 }}
                animate={{
                  width:
                    timelineStages.length === 1
                      ? "100%"
                      : `${(activeStage / (timelineStages.length - 1)) * 100}%`,
                }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>

            {/* Timeline Dots */}
            {timelineStages.map((stage, index) => (
              <motion.button
                key={index}
                onClick={() => onStageClick(index)}
                className={`group relative flex flex-col items-center transition-all duration-200 z-10 ${index === activeStage ? "scale-110" : "hover:scale-105"}`}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95 }}
              >
                {/* Dot */}
                <div
                  className={`w-5 h-5 rounded-full border-2 border-white/30 transition-all duration-200 ${index === activeStage ? "shadow-lg shadow-white/50 border-white" : "hover:border-white/50"}`}
                  style={{
                    backgroundColor: index === activeStage ? stage.color : "rgba(255,255,255,0.2)",
                  }}
                />

                {/* Year Label */}
                <div
                  className={`mt-1.5 text-xs font-bold transition-all duration-200 ${index === activeStage ? "text-white" : "text-white/70 group-hover:text-white/90"}`}
                >
                  {stage.year}
                </div>

                {/* Title on hover */}
                <div className="absolute top-full mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                  <div className="bg-black/80 backdrop-blur-sm rounded-lg px-2 py-1.5 text-white text-xs font-medium whitespace-nowrap">
                    {stage.title}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Auto-play Toggle */}
        <div className="flex justify-center mt-4">
          <button
            onClick={onToggleAutoPlay}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${isAutoPlaying ? "bg-white/20 text-white border border-white/30" : "bg-white/10 text-white/70 border border-white/20"}`}
          >
            {isAutoPlaying
              ? t("aboutUs.history.navigation.pause")
              : t("aboutUs.history.navigation.autoPlay")}
          </button>
        </div>
      </div>
    </div>
  );
};
