"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { AboutUsHeader } from "./AboutUsHeader";
import { AboutUsBackground } from "./AboutUsBackground";
import { AboutUsContent } from "./AboutUsContent";
import { AboutUsVisual } from "./AboutUsVisual";
import { AboutUsNavigation } from "./AboutUsNavigation";
import { getTimelineStages, TimelineStage } from "./timelineData";
import { useI18n } from "@/hooks/useI18n";

export interface AboutUsSectionProps {
  className?: string;
}

const AboutUsSection: React.FC<AboutUsSectionProps> = ({ className = "" }) => {
  const { t } = useI18n();
  const [activeStage, setActiveStage] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  
  // Generar timeline stages con traducciones
  const timelineStages = useMemo(() => getTimelineStages(t), [t]);

  // Auto-play functionality - array de dependencias estable con solo isAutoPlaying
  useEffect(() => {
    if (!isAutoPlaying) {
      return;
    }
    
    const interval = setInterval(() => {
      setActiveStage((prev) => {
        // El timeline siempre tiene 5 etapas
        return (prev + 1) % 5;
      });
    }, 5000);
    
    return () => {
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAutoPlaying]); // Solo isAutoPlaying - longitud constante del array

  const handleStageClick = (index: number) => {
    setActiveStage(index);
    setIsAutoPlaying(false);
  };

  const handlePrevious = () => {
    setActiveStage((prev) => (prev - 1 + timelineStages.length) % timelineStages.length);
    setIsAutoPlaying(false);
  };

  const handleNext = () => {
    setActiveStage((prev) => (prev + 1) % timelineStages.length);
    setIsAutoPlaying(false);
  };

  const handleToggleAutoPlay = () => {
    setIsAutoPlaying(!isAutoPlaying);
  };

  const currentStage = timelineStages[activeStage];

  return (
    <section
      id="nuestra-evolucion"
      className={`pt-8 pb-4 bg-gradient-to-br from-amaxoft-blue/5 via-slate-50 to-slate-100 relative overflow-hidden ${className}`}
    >
      {/* Header */}
      <AboutUsHeader />

      {/* Main Timeline Container */}
      <div className="relative min-h-[55vh] sm:min-h-[60vh] md:min-h-[62vh] lg:min-h-[65vh] flex flex-col">
        {/* Background Image with Overlay */}
        <AboutUsBackground activeStage={activeStage} currentStage={currentStage} />

        {/* Content Area */}
        <div className="relative z-10 flex-1 flex flex-col justify-center">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12 items-center">
              {/* Left Side - Content */}
              <AboutUsContent activeStage={activeStage} currentStage={currentStage} />

              {/* Right Side - Visual Element */}
              <AboutUsVisual activeStage={activeStage} currentStage={currentStage} />
            </div>
          </div>
        </div>

        {/* Navigation Controls */}
        <AboutUsNavigation
          activeStage={activeStage}
          timelineStages={timelineStages}
          isAutoPlaying={isAutoPlaying}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onStageClick={handleStageClick}
          onToggleAutoPlay={handleToggleAutoPlay}
        />
      </div>
    </section>
  );
};

export default AboutUsSection;
