"use client";

import React, { useState, useEffect } from "react";
import { AboutUsHeader } from "./AboutUsHeader";
import { AboutUsBackground } from "./AboutUsBackground";
import { AboutUsContent } from "./AboutUsContent";
import { AboutUsVisual } from "./AboutUsVisual";
import { AboutUsNavigation } from "./AboutUsNavigation";
import { timelineStages, TimelineStage } from "./timelineData";

export interface AboutUsSectionProps {
  className?: string;
}

const AboutUsSection: React.FC<AboutUsSectionProps> = ({ className = "" }) => {
  const [activeStage, setActiveStage] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setActiveStage((prev) => (prev + 1) % timelineStages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying]);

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
