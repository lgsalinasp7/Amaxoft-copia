"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { TimelineStage } from "./timelineData";

interface AboutUsVisualProps {
  activeStage: number;
  currentStage: TimelineStage;
}

export const AboutUsVisual: React.FC<AboutUsVisualProps> = ({ activeStage, currentStage }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`visual-${activeStage}`}
        initial={{ opacity: 0, x: 50, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: -50, scale: 0.9 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex justify-center items-center"
      >
        <div className="relative">
          <div
            className="w-56 h-56 sm:w-60 sm:h-60 md:w-64 md:h-64 rounded-full flex items-center justify-center backdrop-blur-sm border-4 border-white/30 shadow-2xl"
            style={{ backgroundColor: `${currentStage.color}20` }}
          >
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center p-3"
              style={{
                backgroundColor:
                  activeStage === 0 ||
                  activeStage === 1 ||
                  activeStage === 2 ||
                  activeStage === 3 ||
                  activeStage === 4
                    ? "white"
                    : currentStage.color,
              }}
            >
              {/* MS-DOS logo for 1992 stage, Clipper for 1995 stage, Windows for 1995-1997 stage in the big circle */}
              {activeStage === 0 ? (
                <Image
                  src="/optimized/msdosSF_sm.webp"
                  alt="MS-DOS Logo"
                  width={72}
                  height={72}
                  className="object-contain w-full h-full"
                  priority
                />
              ) : activeStage === 1 ? (
                <Image
                  src="/optimized/clipperL_sm.webp"
                  alt="Clipper Logo"
                  width={72}
                  height={72}
                  className="object-contain w-full h-full"
                  priority
                />
              ) : activeStage === 2 ? (
                <Image
                  src="/optimized/windows_sm.webp"
                  alt="Windows Logo"
                  width={72}
                  height={72}
                  className="object-contain w-full h-full"
                  priority
                />
              ) : activeStage === 3 ? (
                <Image
                  src="/optimized/windows12_sm.webp"
                  alt="Windows 11 Logo"
                  width={72}
                  height={72}
                  className="object-contain w-full h-full"
                  priority
                />
              ) : activeStage === 4 ? (
                <Image
                  src="/optimized/AmaLogo_sm.webp"
                  alt="AMAXOFT Logo"
                  width={72}
                  height={72}
                  className="object-contain w-full h-full"
                  priority
                />
              ) : (
                <div className="text-white scale-150">{currentStage.icon}</div>
              )}
            </div>
          </div>

          {/* Animated rings */}
          <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-ping" />
          <div className="absolute inset-4 rounded-full border border-white/30 animate-pulse" />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
