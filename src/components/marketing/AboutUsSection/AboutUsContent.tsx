"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { TimelineStage } from "./timelineData";

interface AboutUsContentProps {
  activeStage: number;
  currentStage: TimelineStage;
}

export const AboutUsContent: React.FC<AboutUsContentProps> = ({ activeStage, currentStage }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`content-${activeStage}`}
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 50 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="text-white max-h-[40vh] sm:max-h-[42vh] md:max-h-[45vh] lg:max-h-[48vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/30 scrollbar-track-transparent pr-2 sm:pr-4"
      >
        <div className="flex items-center space-x-2 sm:space-x-4 mb-2 sm:mb-3 md:mb-4">
          <div
            className="w-12 h-12 sm:w-16 sm:h-16 flex-shrink-0 rounded-xl sm:rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20"
            style={{
              backgroundColor:
                activeStage === 0 ||
                activeStage === 1 ||
                activeStage === 2 ||
                activeStage === 3 ||
                activeStage === 4
                  ? "white"
                  : `${currentStage.color}40`,
            }}
          >
            {/* MS-DOS logo for 1992 stage, Clipper for 1995 stage, Windows for 1995-1997 stage, otherwise show icon */}
            {activeStage === 0 ? (
              <Image
                src="/optimized/msdosSF_sm.webp"
                alt="MS-DOS Logo"
                width={32}
                height={32}
                className="object-contain w-6 h-6 sm:w-8 sm:h-8"
                priority
              />
            ) : activeStage === 1 ? (
              <Image
                src="/optimized/clipperL_sm.webp"
                alt="Clipper Logo"
                width={32}
                height={32}
                className="object-contain w-6 h-6 sm:w-8 sm:h-8"
                priority
              />
            ) : activeStage === 2 ? (
              <Image
                src="/optimized/windows_sm.webp"
                alt="Windows Logo"
                width={32}
                height={32}
                className="object-contain w-6 h-6 sm:w-8 sm:h-8"
                priority
              />
            ) : activeStage === 3 ? (
              <Image
                src="/optimized/windows12_sm.webp"
                alt="Windows 11 Logo"
                width={32}
                height={32}
                className="object-contain w-6 h-6 sm:w-8 sm:h-8"
                priority
              />
            ) : activeStage === 4 ? (
              <Image
                src="/optimized/AmaLogo_sm.webp"
                alt="AMAXOFT Logo"
                width={40}
                height={40}
                className="object-contain w-8 h-8 sm:w-10 sm:h-10"
                priority
              />
            ) : (
              <div style={{ color: "white" }} className="w-6 h-6 sm:w-8 sm:h-8">
                {currentStage.icon}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div
              className="text-base sm:text-lg md:text-xl lg:text-xl xl:text-2xl font-bold mb-1 sm:mb-2 whitespace-nowrap"
              style={{ color: "white" }}
            >
              {currentStage.year}
            </div>
            <h2 className="text-sm sm:text-base md:text-lg lg:text-lg xl:text-xl font-bold truncate">
              {currentStage.title}
            </h2>
          </div>
        </div>

        <p className="text-xs sm:text-sm md:text-sm lg:text-sm xl:text-base text-white/90 mb-1 sm:mb-2 md:mb-3 leading-relaxed">
          {currentStage.description}
        </p>

        <p className="text-xs sm:text-xs md:text-xs lg:text-xs xl:text-sm text-white/80 leading-relaxed">
          {currentStage.details}
        </p>
      </motion.div>
    </AnimatePresence>
  );
};
