"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TimelineStage } from './timelineData';

interface AboutUsBackgroundProps {
  activeStage: number;
  currentStage: TimelineStage;
}

export const AboutUsBackground: React.FC<AboutUsBackgroundProps> = ({ activeStage, currentStage }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div 
        key={activeStage} 
        initial={{ opacity: 0, scale: 1.1 }} 
        animate={{ opacity: 1, scale: 1 }} 
        exit={{ opacity: 0, scale: 0.9 }} 
        transition={{ duration: 1.2, ease: "easeInOut" }} 
        className="absolute inset-0 z-0" 
        style={{ background: currentStage.backgroundImage }}
      >
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
      </motion.div>
    </AnimatePresence>
  );
};
